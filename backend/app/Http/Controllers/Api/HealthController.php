<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Comprobación de estado del servicio: indica si la API y la base de datos responden.
 * La usa Railway como healthcheck y sirve como URL pública de verificación.
 */
class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        try {
            DB::select('SELECT 1');
            $baseDatos = 'ok';
        } catch (Throwable) {
            $baseDatos = 'error';
        }

        $status = $baseDatos === 'ok' ? 200 : 503;

        return response()->json([
            'status' => $status === 200 ? 'ok' : 'degraded',
            'database' => $baseDatos,
            'timestamp' => now()->utc()->format('Y-m-d\TH:i:s\Z'),
        ], $status);
    }
}
