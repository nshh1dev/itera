// Windows PowerShell 5.1. Una instancia por consola, sin servicio ni puerto TCP.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Pipes;
using System.Runtime.InteropServices;
using System.Security.AccessControl;
using System.Security.Principal;
using System.Threading.Tasks;
using Microsoft.Win32.SafeHandles;

public sealed class DockerWslPipe : IDisposable
{
    // NamedPipeServerStream no expone PIPE_REJECT_REMOTE_CLIENTS en .NET Framework.
    const uint DuplexAsync = 0x00000003 | 0x40000000;
    const uint FirstInstance = 0x00080000;
    const uint MessageLocalOnly = 0x00000004 | 0x00000008;

    [StructLayout(LayoutKind.Sequential)]
    struct SecurityAttributes
    {
        public int Size;
        public IntPtr Descriptor;
        public int Inherit;
    }

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    static extern SafePipeHandle CreateNamedPipe(string name, uint access, uint mode,
        uint instances, uint output, uint input, uint timeout, ref SecurityAttributes security);

    readonly string name = "itera-" + Guid.NewGuid().ToString("N");
    readonly string distribution;
    readonly byte[] acl;
    readonly HashSet<Process> active = new HashSet<Process>();
    NamedPipeServerStream listener;
    public string Endpoint { get { return "npipe:////./pipe/" + name; } }

    public DockerWslPipe(string distro)
    {
        if (!System.Text.RegularExpressions.Regex.IsMatch(distro, @"\A[A-Za-z0-9][A-Za-z0-9._-]*\z"))
            throw new ArgumentException("Distribucion WSL no valida");
        distribution = distro;
        string sid = WindowsIdentity.GetCurrent().User.Value;
        var descriptor = new RawSecurityDescriptor("D:P(A;;GA;;;" + sid + ")");
        acl = new byte[descriptor.BinaryLength];
        descriptor.GetBinaryForm(acl, 0);
        listener = Open(FirstInstance);
        AppDomain.CurrentDomain.ProcessExit += OnExit;
        Listen();
    }

    NamedPipeServerStream Open(uint flags)
    {
        var pinned = GCHandle.Alloc(acl, GCHandleType.Pinned);
        try
        {
            var security = new SecurityAttributes { Size = Marshal.SizeOf(typeof(SecurityAttributes)), Descriptor = pinned.AddrOfPinnedObject() };
            var handle = CreateNamedPipe(@"\\.\pipe\" + name, DuplexAsync | flags, MessageLocalOnly,
                255, 65536, 65536, 0, ref security);
            if (handle.IsInvalid) throw new System.ComponentModel.Win32Exception(Marshal.GetLastWin32Error());
            return new NamedPipeServerStream(PipeDirection.InOut, true, false, handle);
        }
        finally { pinned.Free(); }
    }

    async void Listen()
    {
        try
        {
            while (true)
            {
                var client = listener;
                if (client == null) return;
                await client.WaitForConnectionAsync().ConfigureAwait(false);
                lock (active)
                {
                    if (listener == null) return;
                    // No dejar el nombre libre entre dos conexiones.
                    listener = Open(0);
                }
                Relay(client);
            }
        }
        catch (Exception e)
        {
            if (listener != null) Console.Error.WriteLine("Tuberia Docker: " + e.Message);
            Dispose();
        }
    }

    // El stdin de Process tiene buffer. Una peticion corta (por ejemplo /_ping)
    // no puede esperar al siguiente bloque para llegar al socket.
    static async Task Send(Stream source, Stream stdin)
    {
        byte[] buffer = new byte[65536];
        int count;
        while ((count = await source.ReadAsync(buffer, 0, buffer.Length).ConfigureAwait(false)) > 0)
        {
            await stdin.WriteAsync(buffer, 0, count).ConfigureAwait(false);
            await stdin.FlushAsync().ConfigureAwait(false);
        }
    }

    async void Relay(NamedPipeServerStream client)
    {
        using (client)
        using (var wsl = new Process())
        {
            wsl.StartInfo = new ProcessStartInfo {
                FileName = Path.Combine(Environment.SystemDirectory, "wsl.exe"),
                Arguments = "-d " + distribution + " -u root --exec /usr/bin/docker --host unix:///var/run/docker.sock system dial-stdio",
                UseShellExecute = false, CreateNoWindow = true,
                RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true
            };
            try
            {
                lock (active)
                {
                    if (listener == null) return;
                    wsl.Start();
                    active.Add(wsl);
                }
                wsl.BeginErrorReadLine();
                var input = Send(client, wsl.StandardInput.BaseStream);
                var output = wsl.StandardOutput.BaseStream.CopyToAsync(client);
                if (await Task.WhenAny(input, output).ConfigureAwait(false) == input && client.IsConnected)
                {
                    // Docker puede cerrar solo la escritura y seguir esperando la respuesta.
                    await input.ConfigureAwait(false);
                    wsl.StandardInput.Close();
                }
                if (client.IsConnected) await output.ConfigureAwait(false);
            }
            catch (IOException) { /* El cliente cancelo la conexion. */ }
            catch (ObjectDisposedException) { }
            catch (Exception e) { Console.Error.WriteLine("Transporte Docker: " + e.Message); }
            finally
            {
                // Una suscripcion a logs/eventos puede seguir abierta tras perder
                // el cliente. Cerrar solo el wsl.exe creado para esta conexion.
                lock (active) { if (active.Remove(wsl)) Stop(wsl); }
            }
        }
    }

    static void Stop(Process child)
    {
        try { if (!child.HasExited) child.Kill(); }
        catch (InvalidOperationException) { }
        catch (System.ComponentModel.Win32Exception e) { Console.Error.WriteLine(e.Message); }
    }

    void OnExit(object sender, EventArgs args) { Dispose(); }

    public void Dispose()
    {
        lock (active)
        {
            AppDomain.CurrentDomain.ProcessExit -= OnExit;
            var pending = listener;
            listener = null;
            if (pending != null) pending.Dispose();
            foreach (var child in active) Stop(child);
            active.Clear();
        }
    }
}
