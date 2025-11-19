## Seed
--
```
pnpm run seed
```

## To login:
```
// Admin:
{
  "email": "ramin@nixuite",
  "password": "r123456"
}

// Moderator:
{
  "email": "modir@nixuite",
  "password": "m123456"
}

// Users:
{
  "email": "alice@nixuite.local",
  "password": "User123"
}

{
  "email": "bob@nixuite.local",
  "password": "User123"
}
```
------------------------------------------------------------
## تولید dtoخای بک اند برای فرانت اند:

```
pnpm run gen:types
```

## Create new App object:
--
```
{
  "title": "Adobe Photoshop",
  "description": "Top most useful photo editor in the world!",
  "type": "standaloneApp",
  "downloadUrl": "https://www.adobe.com/products/photoshop/free-trial-download.html",
  "version": "24.0.0",
  "globalPriority": 3
}
```

## Run Docker Compose
--
```
# اگر از Docker Compose v1 استفاده می‌کنی:
docker-compose up -d

# یا اگر Docker Compose v2 (با CLI جدید) نصب است:
docker compose up -d
```
