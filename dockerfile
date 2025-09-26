# Use Node.js 20 Alpine as the base image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install Vite globally
RUN npm install -g vite

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all files
COPY . .

# Expose port 5173 (Vite's default port)
EXPOSE 5173

# Start Vite development server
CMD ["npm", "run", "dev", "--", "--host"]