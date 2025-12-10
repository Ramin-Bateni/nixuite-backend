import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { sessionConfig } from './common/config/session.config';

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
    origin: process.env.CLIENT_URLS?.includes(',') 
      ? process.env.CLIENT_URLS.split(',') 
      : process.env.CLIENT_URLS,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    // exposedHeaders: ['Authorization'], // در صورت نیاز
  });

  // 🔐 Session middleware for OAuth client_key storage
  app.use(sessionConfig);


  await app.listen(process.env.PORT ?? 5000);
}
bootstrap();
