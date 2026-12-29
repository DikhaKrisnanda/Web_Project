<?php

namespace Tests\Feature;

use Tests\TestCase;

class CorsConfigTest extends TestCase
{
    public function test_preflight_allows_local_frontend_origins(): void
    {
        $origins = [
            'http://127.0.0.1:5500',
            'http://localhost:5500',
            'http://127.0.0.1:5173',
            'http://localhost:5173',
        ];

        foreach ($origins as $origin) {
            $response = $this->withHeaders([
                'Origin' => $origin,
                'Access-Control-Request-Method' => 'GET',
                'Access-Control-Request-Headers' => 'Authorization, Content-Type',
            ])->options('/api/media');

            $response->assertHeader('Access-Control-Allow-Origin', $origin);
        }
    }
}
