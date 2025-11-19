import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Swagger setup -------------------------------

  const config = new DocumentBuilder()
    .setTitle('Nixuite Web API')
    .setDescription('API for App Store and Auth')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
        name: 'Authorization', // 👈 این مهمه
        description: 'خودش پیشوند Bearer داره، تو فقط توکن را درج کن و تمام.',
      },
      'jwt', // <-- این کلید باید با @ApiBearerAuth('jwt') مطابقت داشته باشه
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, document);

  // ---------------------------------------------

  // 🔑 Enable CORS globally
  app.enableCors({
    origin: process.env.FRONTEND_URL,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    // exposedHeaders: ['Authorization'], // در صورت نیاز
  });

  await app.listen(process.env.PORT ?? 5000);
}
bootstrap();
