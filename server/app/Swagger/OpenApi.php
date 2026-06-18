<?php

namespace App\Swagger;

use OpenApi\Attributes as OA;

#[OA\Info(
    title: 'Simple Blog System API',
    version: '1.0.0',
    description: 'REST API for the Simple Blog System backend. GET routes for posts, categories, tags, and post comments/likes are public (published content only). All write routes require a Bearer token via Laravel Sanctum.'
)]
#[OA\Server(
    url: 'http://127.0.0.1:8000',
    description: 'Local development server'
)]
#[OA\SecurityScheme(
    securityScheme: 'bearerAuth',
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'Bearer token'
)]
class OpenApi {}
