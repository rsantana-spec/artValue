/**
 * Servidor Express de Art&Value (Puerto 3000)
 * Actúa como puente HTTP/JSON entre la interfaz web (HTML5/CSS3/JS)
 * y los módulos originales en Python mediante api_bridge.py.
 */

import express from 'express';
import type { Request, Response } from 'express';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;
const PYTHON_BRIDGE = path.resolve(__dirname, 'api_bridge.py');

interface PythonResponse {
  ok: boolean;
  mensaje?: string;
  [clave: string]: unknown;
}

/**
 * Ejecuta api_bridge.py enviando { action, payload } por stdin
 * y leyendo la respuesta JSON por stdout.
 */
function ejecutarPythonBridge(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<PythonResponse> {
  return new Promise((resolve) => {
    const proceso = spawn('python3', [PYTHON_BRIDGE], {
      cwd: __dirname,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let salida = '';
    let errorSalida = '';
    let finalizado = false;

    const temporizador = setTimeout(() => {
      if (!finalizado) {
        finalizado = true;
        proceso.kill('SIGTERM');
        resolve({
          ok: false,
          mensaje: 'Tiempo de espera agotado al ejecutar el módulo en Python.',
        });
      }
    }, 10000);

    proceso.stdout.on('data', (chunk: Buffer) => {
      salida += chunk.toString('utf-8');
    });

    proceso.stderr.on('data', (chunk: Buffer) => {
      errorSalida += chunk.toString('utf-8');
    });

    proceso.on('error', (err: Error) => {
      if (!finalizado) {
        finalizado = true;
        clearTimeout(temporizador);
        resolve({
          ok: false,
          mensaje: `No se pudo iniciar Python: ${err.message}`,
        });
      }
    });

    proceso.on('close', (codigo: number | null) => {
      if (finalizado) return;
      finalizado = true;
      clearTimeout(temporizador);

      const textoLimpio = salida.trim();
      if (!textoLimpio) {
        resolve({
          ok: false,
          mensaje:
            errorSalida.trim() ||
            `El proceso Python finalizó sin respuesta (código ${codigo ?? 'desconocido'}).`,
        });
        return;
      }

      try {
        const parsed = JSON.parse(textoLimpio) as PythonResponse;
        resolve(parsed);
      } catch {
        resolve({
          ok: false,
          mensaje: `Respuesta no válida de Python: ${textoLimpio.slice(0, 180)}`,
        });
      }
    });

    proceso.stdin.write(JSON.stringify({ action, payload }));
    proceso.stdin.end();
  });
}

async function iniciarServidor(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Verificación del puente Python
  app.get('/api/health', (_req: Request, res: Response) => {
    const existeBridge = fs.existsSync(PYTHON_BRIDGE);
    res.json({
      ok: existeBridge,
      servicio: 'Art&Value Python Bridge',
      modulos: [
        'menu.py',
        'catalogo.py',
        'materiales.py',
        'operaciones.py',
        'archivos.py',
      ],
    });
  });

  // Módulo archivos.py / usuarios.txt
  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const resultado = await ejecutarPythonBridge(
      'login',
      (req.body as Record<string, unknown>) ?? {}
    );
    res.status(resultado.ok ? 200 : 401).json(resultado);
  });

  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const resultado = await ejecutarPythonBridge(
      'register',
      (req.body as Record<string, unknown>) ?? {}
    );
    res.status(resultado.ok ? 201 : 400).json(resultado);
  });

  app.get('/api/usuarios', async (_req: Request, res: Response) => {
    const resultado = await ejecutarPythonBridge('list_users', {});
    res.status(resultado.ok ? 200 : 500).json(resultado);
  });

  // Módulos catalogo.py / materiales.py / materiales*.txt
  app.get('/api/materiales', async (_req: Request, res: Response) => {
    const resultado = await ejecutarPythonBridge('get_catalog', {});
    res.status(resultado.ok ? 200 : 500).json(resultado);
  });

  app.post('/api/materiales', async (req: Request, res: Response) => {
    const resultado = await ejecutarPythonBridge(
      'add_material',
      (req.body as Record<string, unknown>) ?? {}
    );
    res.status(resultado.ok ? 201 : 400).json(resultado);
  });

  app.put('/api/materiales/:id', async (req: Request, res: Response) => {
    const payload = {
      ...((req.body as Record<string, unknown>) ?? {}),
      id: Number(req.params.id),
    };
    const resultado = await ejecutarPythonBridge('update_material', payload);
    res.status(resultado.ok ? 200 : 400).json(resultado);
  });

  app.delete('/api/materiales/:id', async (req: Request, res: Response) => {
    const formato =
      typeof req.query.formato === 'string'
        ? req.query.formato
        : ((req.body as Record<string, unknown> | undefined)?.formato as string) ||
          'Tradicional';
    const resultado = await ejecutarPythonBridge('delete_material', {
      id: Number(req.params.id),
      formato,
    });
    res.status(resultado.ok ? 200 : 400).json(resultado);
  });

  // Módulos menu.py / cotizaciones.json
  app.get('/api/cotizaciones', async (_req: Request, res: Response) => {
    const resultado = await ejecutarPythonBridge('list_quotes', {});
    res.status(resultado.ok ? 200 : 500).json(resultado);
  });

  app.post('/api/cotizaciones', async (req: Request, res: Response) => {
    const resultado = await ejecutarPythonBridge(
      'save_quote',
      (req.body as Record<string, unknown>) ?? {}
    );
    res.status(resultado.ok ? 201 : 400).json(resultado);
  });

  app.delete('/api/cotizaciones/:id', async (req: Request, res: Response) => {
    const resultado = await ejecutarPythonBridge('delete_quote', {
      id: req.params.id,
    });
    res.status(resultado.ok ? 200 : 400).json(resultado);
  });

  // Módulo operaciones.py
  app.post('/api/operaciones/calcular', async (req: Request, res: Response) => {
    const resultado = await ejecutarPythonBridge(
      'operations_calc',
      (req.body as Record<string, unknown>) ?? {}
    );
    res.status(resultado.ok ? 200 : 400).json(resultado);
  });

  // Montar Vite en desarrollo o servir carpeta dist en producción
  const esProduccion = process.env.NODE_ENV === 'production';
  if (!esProduccion) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Art&Value servidor activo en http://0.0.0.0:${PORT}`);
  });
}

iniciarServidor().catch((error: unknown) => {
  console.error('Error al iniciar el servidor:', error);
  process.exit(1);
});
