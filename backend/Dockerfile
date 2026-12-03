FROM php:8.4-cli

# Paket sistem + ekstensi PHP yang dibutuhkan (pgsql untuk PostgreSQL)
RUN apt-get update && apt-get install -y \
        git unzip libpq-dev libzip-dev \
    && docker-php-ext-install pdo_pgsql zip bcmath \
    && rm -rf /var/lib/apt/lists/*

# Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Salin composer.json dulu agar layer install ter-cache
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts

# Salin sisa kode, lalu selesaikan autoload
COPY . .
RUN composer dump-autoload --optimize \
    && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# Render mengisi $PORT saat jalan (default 10000)
ENV PORT=10000
EXPOSE 10000

# Cache config (baca env saat start), migrasi, lalu jalankan server
CMD ["sh", "-c", "php artisan config:cache && php artisan migrate --force && php artisan serve --host=0.0.0.0 --port=${PORT}"]