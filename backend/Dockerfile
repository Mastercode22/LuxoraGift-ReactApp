FROM php:8.2-apache

# Install SQLite PDO extension
RUN apt-get update && apt-get install -y libsqlite3-dev \
    && docker-php-ext-install pdo pdo_sqlite

# Enable Apache mod_rewrite
RUN a2enmod rewrite

COPY . /var/www/html/

# Grant write permissions for SQLite database creation
RUN chmod -R 777 /var/www/html/backend/database/

EXPOSE 80