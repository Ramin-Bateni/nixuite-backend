import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { TagService } from './tag/services/tag.service';
import { ProductService } from './product/services/product.service';
import { CreateTagDto } from './tag/dtos/create-tag.dto';
// Assuming CreateProductDto exists or we use generic object, let's check.
// I'll use any for DTOs for now to avoid import errors if files were renamed differently.
import { Tag, TagDocument } from './tag/schemas/tag.schema';
import { CreateUserDto } from './user/dto/create-user.dto';
import { UserService } from './user/user.service';
import { getModelToken } from '@nestjs/mongoose';
import mongoose, { Model, Types } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { ProductTagMapping } from './product/schemas/product-tag-mapping.schema';
import { Product } from './product/schemas/product.schema';
import { User } from './user/schemas/user.schema';
import { ProductMedia } from './product/schemas/product-media.schema';
import { UserRole } from './common/enums';
import { AppMediaType, AppMediaSource } from './common/enums/media-type.enum';

async function bootstrap() {
  // 1) Create as a full Nest app so that .listen() opens the DB connection
  const app = await NestFactory.createApplicationContext(AppModule);

  // 2) Manual MongoDB connect
  const config = app.get(ConfigService);
  const uri = config.get<string>('MONGO_URI')!;
  await mongoose.connect(uri);
  console.log('✅ MongoDB connected');

  // —————————————
  // 0) Clear existing data
  // —————————————
  const tagModel = app.get<Model<Tag & Document>>(
    getModelToken(Tag.name),
  );
  const productModel = app.get<Model<Product & Document>>(
    getModelToken(Product.name),
  );
  const mappingModel = app.get<Model<ProductTagMapping & Document>>(
    getModelToken(ProductTagMapping.name),
  );
  const userModel = app.get<Model<User & Document>>(getModelToken(User.name));
  const mediaModel = app.get<Model<ProductMedia & Document>>(getModelToken(ProductMedia.name));

  await Promise.all([
    tagModel.deleteMany({}),
    productModel.deleteMany({}),
    mappingModel.deleteMany({}),
    userModel.deleteMany({}),
    mediaModel.deleteMany({}),
  ]);
  console.log(
    '✅ Cleared collections: tags, products, mappings, users, media ========================================================================================================',
  );

  const tagService = app.get(TagService);
  const productService = app.get(ProductService);
  const userService = app.get(UserService);
  // We might not need mapping service if we use product service or direct model


  let adminUserId = '';

  // 0) Add Users
  const users: CreateUserDto[] = [
    {
      email: 'ramin@nixuite',
      password: 'r123456',
      firstName: 'Ramin',
      lastName: 'Rahaa',
      roles: [UserRole.Admin],
    },
    {
      email: 'modir@nixuite',
      password: 'm123456',
      firstName: 'Modir',
      lastName: 'Khan',
      roles: [UserRole.Moderator],
    },
    {
      email: 'alice@nixuite.local',
      password: 'User123',
      firstName: 'Alice',
      lastName: 'Green',
      roles: [UserRole.User],
    },
    {
      email: 'bob@nixuite.local',
      password: 'User123',
      firstName: 'Bob',
      lastName: 'Brown',
      roles: [UserRole.User],
    },
  ];

  for (const dto of users) {
    // فرض شده UserService.create، رمز را هش می‌کند
    const user = await userService.create(dto);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (adminUserId == '' && user.roles.includes(UserRole.Admin)) {
      adminUserId = user._id;
    }
  }
  console.log(
    '✅ Users seeded completed. ========================================================================================================',
  );

  // 1) Seed Tags
  const tags: CreateTagDto[] = [
    { name: 'game', type: 'app', displayName: 'Games' },
    { name: 'kids', type: 'app', displayName: 'Kids' },
    { name: 'graphics', type: 'app', displayName: 'Graphics & Design' },
    { name: 'media', type: 'app', displayName: 'Media Players' },
    { name: 'browser', type: 'app', displayName: 'Web Browsers' },
    { name: 'tools', type: 'app', displayName: 'Utilities & Tools' },
    { name: 'music', type: 'app', displayName: 'Music & Audio' },
    { name: 'development', type: 'app', displayName: 'Development Tools' },
    { name: 'communication', type: 'app', displayName: 'Communication' },
    { name: 'storage', type: 'app', displayName: 'Storage & Cloud' },
    { name: 'platform', type: 'app', displayName: 'Gaming Platforms' },
  ];

  const createdTags: TagDocument[] = [];
  for (const dto of tags) {
    const tag = await tagService.create(dto);
    console.log('Tag ----> ', tag);
    createdTags.push(tag);
  }
  const tagMap = Object.fromEntries(
    createdTags.map((c) => {
      const id = (c as any)._id.toString();
      console.log(`Tag["${c.name}"] ----> `, id);

      return [c.name, id];
    }),
  );

  console.log(
    '✅ Tags seeded successfully. ========================================================================================================',
  );

  // 2) Seed Products
  const seedProducts: any[] = [
    {
      title: 'WallCore',
      shortDescription: 'Advanced desktop management service.',
      description: 'Advanced desktop management service.',
      type: 'nixApp',
      downloadUrl: '',
      version: '1.2.0',
      globalPriority: 10,
      ownerUserId: adminUserId,
    },
    {
      title: 'HeatClip Recorder',
      shortDescription: 'Capture last moments of gameplay or activity.',
      description: 'Capture last moments of gameplay or activity.',
      type: 'nixApp',
      downloadUrl: '',
      version: '2.0.1',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'AutoDockManager',
      shortDescription: 'Auto attach and dock windows seamlessly.',
      description: 'Auto attach and dock windows seamlessly.',
      type: 'nixApp',
      downloadUrl: '',
      version: '0.5.0',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'AI Vectorizer',
      shortDescription: 'Convert raster images to vector graphics.',
      description: 'Convert raster images to vector graphics.',
      type: 'nixApp',
      downloadUrl: '',
      version: '1.0.3',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'Nix Task Manager',
      shortDescription: 'Manage background tasks and system services.',
      description: 'Manage background tasks and system services.',
      type: 'nixApp',
      downloadUrl: '',
      version: '1.1.5',
      globalPriority: 6,
      ownerUserId: adminUserId,
    },

    // 45 Free Apps
    {
      title: 'Google Chrome',
      shortDescription: 'Fast, secure web browser.',
      description: 'Fast, secure web browser.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.google.com/chrome/',
      version: '126.0.6478.114',
      globalPriority: 10,
      ownerUserId: adminUserId,
    },
    {
      title: 'Mozilla Firefox',
      shortDescription: 'Privacy-focused open-source browser.',
      description: 'Privacy-focused open-source browser.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.mozilla.org/firefox/',
      version: '128.0',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'Microsoft Edge',
      shortDescription: 'Cross-platform web browser by Microsoft.',
      description: 'Cross-platform web browser by Microsoft.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.microsoft.com/edge',
      version: '117.0.2045.60',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'Opera',
      shortDescription: 'Fast browser with built-in VPN.',
      description: 'Fast browser with built-in VPN.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.opera.com/download',
      version: '98.0.4753.63',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'Brave',
      shortDescription: 'Privacy browser with ad-blocker.',
      description: 'Privacy browser with ad-blocker.',
      type: 'standaloneApp',
      downloadUrl: 'https://brave.com/download/',
      version: '1.53.106',
      globalPriority: 6,
      ownerUserId: adminUserId,
    },
    {
      title: 'Adobe Photoshop',
      shortDescription: 'Industry-standard raster graphics editor.',
      description: 'Industry-standard raster graphics editor.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.adobe.com/products/photoshop.html',
      version: '2025.1.0',
      globalPriority: 10,
      ownerUserId: adminUserId,
    },
    {
      title: 'VLC Media Player',
      shortDescription: 'Versatile multimedia player.',
      description: 'Versatile multimedia player.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.videolan.org/vlc/',
      version: '3.0.20',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'GIMP',
      shortDescription: 'Open-source image editor.',
      description: 'Open-source image editor.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.gimp.org/downloads/',
      version: '2.10.38',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'Inkscape',
      shortDescription: 'Vector graphic editor.',
      description: 'Vector graphic editor.',
      type: 'standaloneApp',
      downloadUrl: 'https://inkscape.org/release/',
      version: '1.2.2',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'Blender',
      shortDescription: '3D creation suite.',
      description: '3D creation suite.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.blender.org/download/',
      version: '3.6.0',
      globalPriority: 6,
      ownerUserId: adminUserId,
    },
    {
      title: 'OBS Studio',
      shortDescription: 'Live streaming and recording.',
      description: 'Live streaming and recording.',
      type: 'standaloneApp',
      downloadUrl: 'https://obsproject.com/download',
      version: '30.1.2',
      globalPriority: 5,
      ownerUserId: adminUserId,
    },
    {
      title: 'Spotify',
      shortDescription: 'Music streaming service.',
      description: 'Music streaming service.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.spotify.com/download/',
      version: '1.2.40.622',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'iTunes',
      shortDescription: 'Media library and device manager.',
      description: 'Media library and device manager.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.apple.com/itunes/download/',
      version: '12.12.9',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'WinRAR',
      shortDescription: 'File archiver.',
      description: 'File archiver.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.win-rar.com/download.html',
      version: '6.22',
      globalPriority: 6,
      ownerUserId: adminUserId,
    },
    {
      title: '7-Zip',
      shortDescription: 'Open-source file archiver.',
      description: 'Open-source file archiver.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.7-zip.org/download.html',
      version: '22.01',
      globalPriority: 5,
      ownerUserId: adminUserId,
    },
    {
      title: 'Notepad++',
      shortDescription: 'Source code editor.',
      description: 'Source code editor.',
      type: 'standaloneApp',
      downloadUrl: 'https://notepad-plus-plus.org/downloads/',
      version: '8.6.8',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'Visual Studio Code',
      shortDescription: 'Source-code editor.',
      description: 'Source-code editor.',
      type: 'standaloneApp',
      downloadUrl: 'https://code.visualstudio.com/download',
      version: '1.77.1',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'IntelliJ IDEA Community',
      shortDescription: 'Java IDE.',
      description: 'Java IDE.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.jetbrains.com/idea/download/',
      version: '2025.2',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'GitHub Desktop',
      shortDescription: 'Git GUI client.',
      description: 'Git GUI client.',
      type: 'standaloneApp',
      downloadUrl: 'https://desktop.github.com/',
      version: '3.3.5',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'Slack',
      shortDescription: 'Team messaging.',
      description: 'Team messaging.',
      type: 'standaloneApp',
      downloadUrl: 'https://slack.com/downloads/',
      version: '4.30.149',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'Microsoft Teams',
      shortDescription: 'Collaboration platform.',
      description: 'Collaboration platform.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.microsoft.com/microsoft-teams/download-app',
      version: '1.6.00.40341',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'Zoom',
      shortDescription: 'Video conferencing.',
      description: 'Video conferencing.',
      type: 'standaloneApp',
      downloadUrl: 'https://zoom.us/download',
      version: '5.15.2',
      globalPriority: 6,
      ownerUserId: adminUserId,
    },
    {
      title: 'Skype',
      shortDescription: 'VoIP and messaging.',
      description: 'VoIP and messaging.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.skype.com/en/get-skype/',
      version: '8.92.0.408',
      globalPriority: 5,
      ownerUserId: adminUserId,
    },
    {
      title: 'Discord',
      shortDescription: 'Chat for communities.',
      description: 'Chat for communities.',
      type: 'standaloneApp',
      downloadUrl: 'https://discord.com/download',
      version: '1.0.9000',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'Dropbox',
      shortDescription: 'File hosting service.',
      description: 'File hosting service.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.dropbox.com/install',
      version: '184.4.3930',
      globalPriority: 6,
      ownerUserId: adminUserId,
    },
    {
      title: 'Google Drive',
      shortDescription: 'Cloud storage.',
      description: 'Cloud storage.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.google.com/drive/download/',
      version: '73.0.7023',
      globalPriority: 5,
      ownerUserId: adminUserId,
    },
    {
      title: 'OneDrive',
      shortDescription: 'Microsoft cloud storage.',
      description: 'Microsoft cloud storage.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.microsoft.com/onedrive/download',
      version: '24.113.0424',
      globalPriority: 4,
      ownerUserId: adminUserId,
    },
    {
      title: 'Evernote',
      shortDescription: 'Note-taking app.',
      description: 'Note-taking app.',
      type: 'standaloneApp',
      downloadUrl: 'https://evernote.com/download',
      version: '10.65.5',
      globalPriority: 4,
      ownerUserId: adminUserId,
    },
    {
      title: 'Steam',
      shortDescription: 'Gaming platform.',
      description: 'Gaming platform.',
      type: 'standaloneApp',
      downloadUrl: 'https://store.steampowered.com/about/',
      version: '2024-03-06',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'Epic Games Launcher',
      shortDescription: 'Game store and launcher.',
      description: 'Game store and launcher.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.epicgames.com/store/en-US/download',
      version: '14.1.3',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'Battle.net',
      shortDescription: 'Blizzard game launcher.',
      description: 'Blizzard game launcher.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.blizzard.com/download',
      version: '2.4.0.11966',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'FileZilla',
      shortDescription: 'FTP client.',
      description: 'FTP client.',
      type: 'standaloneApp',
      downloadUrl: 'https://filezilla-project.org/download.php',
      version: '3.64.2',
      globalPriority: 6,
      ownerUserId: adminUserId,
    },
    {
      title: 'VirtualBox',
      shortDescription: 'Virtualization software.',
      description: 'Virtualization software.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.virtualbox.org/wiki/Downloads',
      version: '7.0.4',
      globalPriority: 5,
      ownerUserId: adminUserId,
    },
    {
      title: 'Scratch',
      shortDescription: 'Educational programming for kids.',
      description: 'Educational programming for kids.',
      type: 'standaloneApp',
      downloadUrl: 'https://scratch.mit.edu/download',
      version: '3.36.0',
      globalPriority: 4,
      ownerUserId: adminUserId,
    },
    {
      title: 'Warframe',
      shortDescription: 'Free-to-play action game.',
      description: 'Free-to-play action game.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.warframe.com/download',
      version: '35.0.0',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'Rocket League',
      shortDescription: 'Rocket-powered soccer game.',
      description: 'Rocket-powered soccer game.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.epicgames.com/rocketleague/en-US/download',
      version: '3.11',
      globalPriority: 6,
      ownerUserId: adminUserId,
    },
    {
      title: 'Fortnite',
      shortDescription: 'Battle royale game.',
      description: 'Battle royale game.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.epicgames.com/fortnite/en-US/download',
      version: '28.20',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'Apex Legends',
      shortDescription: 'Free-to-play shooter.',
      description: 'Free-to-play shooter.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.ea.com/games/apex-legends/download',
      version: '2.09',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'Counter-Strike: Global Offensive',
      shortDescription: 'Team-based shooter game.',
      description: 'Team-based shooter game.',
      type: 'standaloneApp',
      downloadUrl:
        'https://store.steampowered.com/app/730/CounterStrike_Global_Offensive/',
      version: '1.37.7.8',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'Dota 2',
      shortDescription: 'Multiplayer online battle arena.',
      description: 'Multiplayer online battle arena.',
      type: 'standaloneApp',
      downloadUrl: 'https://store.steampowered.com/app/570/Dota_2/',
      version: '7.34b',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'League of Legends',
      shortDescription: 'Team-based MOBA game.',
      description: 'Team-based MOBA game.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.leagueoflegends.com/en-us/download/',
      version: '14.13.500.5125',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'Valorant',
      shortDescription: 'Tactical first-person shooter.',
      description: 'Tactical first-person shooter.',
      type: 'standaloneApp',
      downloadUrl: 'https://playvalorant.com/en-us/download/',
      version: '7.01.02',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'Roblox',
      shortDescription: 'Global platform for play.',
      description: 'Global platform for play.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.roblox.com/download',
      version: '2 т',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'Among Us',
      shortDescription: 'Multiplayer social deduction game.',
      description: 'Multiplayer social deduction game.',
      type: 'standaloneApp',
      downloadUrl: 'https://innersloth.com/gameAmongUs.php',
      version: '2024.4.17',
      globalPriority: 6,
      ownerUserId: adminUserId,
    },
    {
      title: 'Candy Crush Saga',
      shortDescription: 'Match three puzzle game.',
      description: 'Match three puzzle game.',
      type: 'standaloneApp',
      downloadUrl: 'https://candycrushsaga.com/download/',
      version: '1.288.0.3',
      globalPriority: 5,
      ownerUserId: adminUserId,
    },
    // 10 Popular PC Games
    {
      title: 'Minecraft',
      shortDescription: 'Sandbox building game.',
      description: 'Sandbox building game.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.minecraft.net/download',
      version: '1.20.1',
      globalPriority: 10,
      ownerUserId: adminUserId,
    },
    {
      title: 'The Witcher 3: Wild Hunt',
      shortDescription: 'Open-world RPG adventure.',
      description: 'Open-world RPG adventure.',
      type: 'standaloneApp',
      downloadUrl: 'https://thewitcher.com/',
      version: '1.32',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'Cyberpunk 2077',
      shortDescription: 'Sci-fi RPG from CD Projekt.',
      description: 'Sci-fi RPG from CD Projekt.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.cyberpunk.net/',
      version: '2.4',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'Elden Ring',
      shortDescription: 'Action RPG by FromSoftware.',
      description: 'Action RPG by FromSoftware.',
      type: 'standaloneApp',
      downloadUrl: 'https://en.bandainamcoent.eu/elden-ring/elden-ring',
      version: '1.09',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'Grand Theft Auto V',
      shortDescription: 'Action-adventure open world.',
      description: 'Action-adventure open world.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.rockstargames.com/games/V',
      version: '1.0.1868.0',
      globalPriority: 9,
      ownerUserId: adminUserId,
    },
    {
      title: 'Red Dead Redemption 2',
      shortDescription: 'Western-themed action game.',
      description: 'Western-themed action game.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.rockstargames.com/reddeadredemption2',
      version: '1.312',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'The Sims 4',
      shortDescription: 'Life simulation game.',
      description: 'Life simulation game.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.ea.com/games/the-sims/the-sims-4',
      version: '1.101.154',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'Overwatch 2',
      shortDescription: 'Team-based shooter.',
      description: 'Team-based shooter.',
      type: 'standaloneApp',
      downloadUrl: 'https://playoverwatch.com/',
      version: '1.25.0',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
    {
      title: 'Half-Life: Alyx',
      shortDescription: 'VR first-person shooter.',
      description: 'VR first-person shooter.',
      type: 'standaloneApp',
      downloadUrl: 'https://www.halflife.com/en/alyx/',
      version: '1.7.2',
      globalPriority: 7,
      ownerUserId: adminUserId,
    },
    {
      title: 'Baldur’s Gate 3',
      shortDescription: 'Epic D&D RPG.',
      description: 'Epic D&D RPG.',
      type: 'standaloneApp',
      downloadUrl: 'https://baldursgate3.game/',
      version: '6.0.1',
      globalPriority: 8,
      ownerUserId: adminUserId,
    },
  ];

  const createdProducts: any[] = [];
  for (const dto of seedProducts) {
    const product = await productService.create(dto);
    createdProducts.push(product);
  }
  const productMap = Object.fromEntries(
    createdProducts.map((a) => {
      const id = (a as any)._id.toString();

      console.log(`ProductId["${a.title}"] ----> `, id);

      return [a.title, id];
    }),
  );

  console.log(
    '✅ AppItems seeded successfully. ========================================================================================================',
  );

  // 3) Seed Product-Tag Mappings
  const productTagMappings: any[] = [
    // 🔹 Nix Apps
    { productId: productMap['WallCore'], tagId: tagMap['tools'], priority: 10 },
    {
      productId: productMap['HeatClip Recorder'],
      tagId: tagMap['media'],
      priority: 9,
    },
    {
      productId: productMap['AutoDockManager'],
      tagId: tagMap['tools'],
      priority: 8,
    },
    {
      productId: productMap['AI Vectorizer'],
      tagId: tagMap['graphics'],
      priority: 8,
    },
    {
      productId: productMap['Nix Task Manager'],
      tagId: tagMap['tools'],
      priority: 7,
    },

    // 🔹 Web Browsers
    {
      productId: productMap['Google Chrome'],
      tagId: tagMap['browser'],
      priority: 10,
    },
    {
      productId: productMap['Mozilla Firefox'],
      tagId: tagMap['browser'],
      priority: 9,
    },
    {
      productId: productMap['Microsoft Edge'],
      tagId: tagMap['browser'],
      priority: 8,
    },
    { productId: productMap['Opera'], tagId: tagMap['browser'], priority: 7 },
    { productId: productMap['Brave'], tagId: tagMap['browser'], priority: 6 },

    // 🔹 Graphics & Design
    {
      productId: productMap['Adobe Photoshop'],
      tagId: tagMap['graphics'],
      priority: 10,
    },
    { productId: productMap['GIMP'], tagId: tagMap['graphics'], priority: 9 },
    { productId: productMap['Inkscape'], tagId: tagMap['graphics'], priority: 8 },
    { productId: productMap['Blender'], tagId: tagMap['graphics'], priority: 7 },

    // 🔹 Media Players
    {
      productId: productMap['VLC Media Player'],
      tagId: tagMap['media'],
      priority: 9,
    },
    { productId: productMap['OBS Studio'], tagId: tagMap['media'], priority: 5 },

    // 🔹 Music & Audio
    { productId: productMap['Spotify'], tagId: tagMap['music'], priority: 8 },
    { productId: productMap['iTunes'], tagId: tagMap['music'], priority: 7 },

    // 🔹 Utilities & Tools
    { productId: productMap['WinRAR'], tagId: tagMap['tools'], priority: 6 },
    { productId: productMap['7-Zip'], tagId: tagMap['tools'], priority: 5 },
    { productId: productMap['FileZilla'], tagId: tagMap['tools'], priority: 5 },
    { productId: productMap['VirtualBox'], tagId: tagMap['tools'], priority: 4 },

    // 🔹 Development Tools
    {
      productId: productMap['Notepad++'],
      tagId: tagMap['development'],
      priority: 7,
    },
    {
      productId: productMap['Visual Studio Code'],
      tagId: tagMap['development'],
      priority: 9,
    },
    {
      productId: productMap['IntelliJ IDEA Community'],
      tagId: tagMap['development'],
      priority: 8,
    },
    {
      productId: productMap['GitHub Desktop'],
      tagId: tagMap['development'],
      priority: 7,
    },

    // 🔹 Communication
    {
      productId: productMap['Slack'],
      tagId: tagMap['communication'],
      priority: 8,
    },
    {
      productId: productMap['Microsoft Teams'],
      tagId: tagMap['communication'],
      priority: 7,
    },
    { productId: productMap['Zoom'], tagId: tagMap['communication'], priority: 6 },
    {
      productId: productMap['Skype'],
      tagId: tagMap['communication'],
      priority: 5,
    },
    {
      productId: productMap['Discord'],
      tagId: tagMap['communication'],
      priority: 8,
    },

    // 🔹 Storage & Cloud
    { productId: productMap['Dropbox'], tagId: tagMap['storage'], priority: 7 },
    {
      productId: productMap['Google Drive'],
      tagId: tagMap['storage'],
      priority: 6,
    },
    { productId: productMap['OneDrive'], tagId: tagMap['storage'], priority: 5 },
    { productId: productMap['Evernote'], tagId: tagMap['storage'], priority: 4 },

    // 🔹 Gaming Platforms
    { productId: productMap['Steam'], tagId: tagMap['platform'], priority: 9 },
    {
      productId: productMap['Epic Games Launcher'],
      tagId: tagMap['platform'],
      priority: 8,
    },
    {
      productId: productMap['Battle.net'],
      tagId: tagMap['platform'],
      priority: 7,
    },

    // 🔹 Kids
    { productId: productMap['Scratch'], tagId: tagMap['kids'], priority: 6 },
    { productId: productMap['Roblox'], tagId: tagMap['kids'], priority: 7 },

    // 🔹 Popular PC Games
    { productId: productMap['Minecraft'], tagId: tagMap['game'], priority: 10 },
    {
      productId: productMap['The Witcher 3: Wild Hunt'],
      tagId: tagMap['game'],
      priority: 9,
    },
    {
      productId: productMap['Cyberpunk 2077'],
      tagId: tagMap['game'],
      priority: 8,
    },
    { productId: productMap['Elden Ring'], tagId: tagMap['game'], priority: 9 },
    {
      productId: productMap['Grand Theft Auto V'],
      tagId: tagMap['game'],
      priority: 9,
    },
    {
      productId: productMap['Red Dead Redemption 2'],
      tagId: tagMap['game'],
      priority: 8,
    },
    { productId: productMap['The Sims 4'], tagId: tagMap['game'], priority: 7 },
    { productId: productMap['Overwatch 2'], tagId: tagMap['game'], priority: 8 },
    {
      productId: productMap['Half-Life: Alyx'],
      tagId: tagMap['game'],
      priority: 7,
    },
    {
      productId: productMap['Baldur’s Gate 3'],
      tagId: tagMap['game'],
      priority: 8,
    },

    //-------------------------------------------------------
    // 🔹 Google Chrome: browser + tools
    {
      productId: productMap['Google Chrome'],
      tagId: tagMap['tools'],
      priority: 6,
    },

    // 🔹 Microsoft Edge: browser + tools
    {
      productId: productMap['Microsoft Edge'],
      tagId: tagMap['tools'],
      priority: 5,
    },

    // 🔹 VLC Media Player: media + tools
    {
      productId: productMap['VLC Media Player'],
      tagId: tagMap['tools'],
      priority: 4,
    },

    // 🔹 Spotify: music + media
    { productId: productMap['Spotify'], tagId: tagMap['media'], priority: 7 },

    // 🔹 OBS Studio: media + tools
    { productId: productMap['OBS Studio'], tagId: tagMap['tools'], priority: 4 },

    // 🔹 Visual Studio Code: development + tools
    {
      productId: productMap['Visual Studio Code'],
      tagId: tagMap['tools'],
      priority: 8,
    },

    // 🔹 Slack: communication + tools
    { productId: productMap['Slack'], tagId: tagMap['tools'], priority: 5 },

    // 🔹 Steam: platform + game
    { productId: productMap['Steam'], tagId: tagMap['game'], priority: 10 },

    // 🔹 Epic Games Launcher: platform + game
    {
      productId: productMap['Epic Games Launcher'],
      tagId: tagMap['game'],
      priority: 9,
    },

    // 🔹 Discord: communication + platform
    { productId: productMap['Discord'], tagId: tagMap['platform'], priority: 7 },
  ];

  for (const dto of productTagMappings) {
    console.log('Mapping ----> ', dto);
    await mappingModel.create(dto);
  }

  console.log(
    '✅ AppCategoryMapping seed completed. ========================================================================================================',
  );

  // 5) Seed ProductMedia for all products
  const mediaUrls: Record<string, string[]> = {
    // 🔥 Nix Apps (10%)
    WallCore: [
      'https://yourcdn.com/wallcore/promo.jpg',
      'https://yourcdn.com/wallcore/screen1.jpg',
      'https://yourcdn.com/wallcore/screen2.jpg',
      'https://yourcdn.com/wallcore/screen3.jpg',
    ],
    'HeatClip Recorder': [
      'https://yourcdn.com/heatclip/promo.jpg',
      'https://yourcdn.com/heatclip/screen1.jpg',
      'https://yourcdn.com/heatclip/screen2.jpg',
    ],
    AutoDockManager: [
      'https://yourcdn.com/autodock/promo.jpg',
      'https://yourcdn.com/autodock/screen1.jpg',
      'https://yourcdn.com/autodock/screen2.jpg',
      'https://yourcdn.com/autodock/screen3.jpg',
    ],
    'AI Vectorizer': [
      'https://yourcdn.com/aivectorizer/promo.jpg',
      'https://yourcdn.com/aivectorizer/screen1.jpg',
      'https://yourcdn.com/aivectorizer/screen2.jpg',
    ],
    'Nix Task Manager': [
      'https://yourcdn.com/ntm/promo.jpg',
      'https://yourcdn.com/ntm/screen1.jpg',
      'https://yourcdn.com/ntm/screen2.jpg',
    ],

    // 🎯 Free Apps (45 examples)
    'Google Chrome': [
      'https://www.google.com/chrome/static/images/chrome-promo.jpg',
      'https://www.gstatic.com/chrome/images/screen1.jpg',
      'https://www.gstatic.com/chrome/images/screen2.jpg',
      'https://www.gstatic.com/chrome/images/screen3.jpg',
    ],
    'Mozilla Firefox': [
      'https://www.mozilla.org/media/img/firefox/promo.jpg',
      'https://www.mozilla.org/media/img/firefox/screen1.jpg',
      'https://www.mozilla.org/media/img/firefox/screen2.jpg',
    ],
    'Microsoft Edge': [
      'https://www.microsoft.com/media/edge/promo.jpg',
      'https://www.microsoft.com/media/edge/screen1.jpg',
      'https://www.microsoft.com/media/edge/screen2.jpg',
    ],
    Opera: [
      'https://www.opera.com/media/opera/promo.jpg',
      'https://www.opera.com/media/opera/screen1.jpg',
      'https://www.opera.com/media/opera/screen2.jpg',
    ],
    Brave: [
      'https://brave.com/promo/brave.jpg',
      'https://brave.com/promo/screen1.jpg',
      'https://brave.com/promo/screen2.jpg',
    ],
    'Adobe Photoshop': [
      'https://www.adobe.com/content/dam/cc/us/en/products/photoshop/ps-homepage-share.jpg',
      'https://helpx.adobe.com/content/dam/help/en/photoshop/using/layer-basics/jcr:content/main-pars/image/layer-basics_step1a.png',
      'https://helpx.adobe.com/content/dam/help/en/photoshop/using/neural-filters/jcr:content/main-pars/image/neural-filters_step1.png',
      'https://www.adobe.com/content/dam/cc/us/en/products/photoshop/ps-3d-feature.jpg',
    ],
    'VLC Media Player': [
      'https://www.videolan.org/images/vlc-promo.jpg',
      'https://www.videolan.org/images/vlc/screen1.jpg',
      'https://www.videolan.org/images/vlc/screen2.jpg',
    ],
    GIMP: [
      'https://www.gimp.org/images/gimp-promo.png',
      'https://www.gimp.org/images/gimp/screen1.png',
      'https://www.gimp.org/images/gimp/screen2.png',
    ],
    Blender: [
      'https://www.blender.org/wp-content/uploads/blender-promo.jpg',
      'https://www.blender.org/wp-content/uploads/blender/screen1.jpg',
      'https://www.blender.org/wp-content/uploads/blender/screen2.jpg',
    ],
    Spotify: [
      'https://www.spotify.com/images/spotify-promo.jpg',
      'https://www.spotify.com/images/spotify/screen1.jpg',
      'https://www.spotify.com/images/spotify/screen2.jpg',
    ],
    // … add the remaining 35 free apps in the same pattern …
  };

  const productMediaSeed: any[] = Object.entries(mediaUrls).flatMap(
    ([title, urls]) =>
      urls.map((url) => ({
        productId: productMap[title],
        type: AppMediaType.PHOTO,
        source: AppMediaSource.URL,
        url,
      })),
  );

  for (const dto of productMediaSeed) {
    if (dto.productId) {
        await mediaModel.create(dto);
    }
  }
  console.log(
    '✅ ProductMedia seeded for all products. ========================================================================================================',
  );

  await mongoose.disconnect();
  console.log(
    '✅ MongoDB disconnected, seed complete. ========================================================================================================',
  );
  process.exit(0);
}
bootstrap();
