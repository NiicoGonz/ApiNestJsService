import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS para permitir peticiones desde aplicaciones móviles
  app.enableCors({
    origin: true, // Permite todas las origenes (en producción deberías especificar las origenes permitidas)
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true, // Permite cookies y headers de autenticación
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('ASED API')
    .setDescription(
      'API para el sistema ASED - Administración de Servicios y Emprendimientos Digitales',
    )
    .setVersion('1.0')
    .addTag('auth', 'Endpoints de autenticación')
    .addTag('location', 'Endpoints de ubicaciones geográficas')
    .addTag('manager', 'Endpoints de gestión de entidades')
    .addTag('paypal', 'Endpoints de integración con PayPal')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
