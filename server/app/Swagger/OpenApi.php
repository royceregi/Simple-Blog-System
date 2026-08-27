<?php

namespace App\Swagger;

use OpenApi\Attributes as OA;

#[OA\Info(
    title: 'Loreva API',
    version: '1.0.0',
    description: 'REST API for Loreva, a knowledge-sharing platform. GET routes for posts, categories, tags, and post comments/likes are public (published content only). All write routes require a Bearer token via Laravel Sanctum.'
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
