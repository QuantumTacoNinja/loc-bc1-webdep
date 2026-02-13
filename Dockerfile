FROM node:18-alpine

# Install Nginx and Supervisord
RUN apk add --no-cache nginx supervisor

# Set working directory
WORKDIR /app

# Copy package.json and install dependencies (including outdated Lodash for retire.js demo)
COPY package.json .
RUN npm install && npm install lodash@4.17.10  # Outdated for detection, no exploit

# Copy application code
COPY . .

# Nginx config: proxy to Node.js on 3000
COPY nginx.conf /etc/nginx/http.d/default.conf

# Supervisord config to run Nginx and Node.js
COPY supervisord.conf /etc/supervisord.conf

# Expose the port (Nginx listens on 80, proxies to 3000)
EXPOSE 80

# Start Supervisord
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]