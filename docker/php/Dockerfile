FROM php:8.2-apache

# Instalar extensiones requeridas por la especificación (pdo_mysql, mbstring, fileinfo)
RUN apt-get update && apt-get install -y --no-install-recommends \
        libonig-dev \
    && docker-php-ext-install pdo_mysql mbstring fileinfo \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

# Permitir .htaccess en /var/www/html para paridad exacta con hosting compartido
RUN sed -i '/<Directory \/var\/www\/>/,/<\/Directory>/ s/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf

# Ajustar límites de subida para MP3 hasta 25MB
RUN { \
      echo 'upload_max_filesize = 26M'; \
      echo 'post_max_size = 28M'; \
      echo 'max_execution_time = 60'; \
    } > /usr/local/etc/php/conf.d/guitarlab.ini

WORKDIR /var/www/html
