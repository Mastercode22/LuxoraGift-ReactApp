FROM php:8.2-apache

# Install PDO MySQL extension
RUN docker-php-ext-install pdo pdo_mysql

# Enable Apache mod_rewrite
RUN a2enmod rewrite

# Force Apache to pass Render environment variables to PHP
RUN echo "PassEnv DB_HOST DB_NAME DB_USER DB_PASS" >> /etc/apache2/apache2.conf

COPY . /var/www/html/

EXPOSE 80