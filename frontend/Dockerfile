FROM node:20-alpine

WORKDIR /app

COPY package*.json /app/
RUN npm install

COPY . /app

# Use docker proxy config for docker environments
RUN cp /app/proxy.conf.docker.json /app/proxy.conf.json

EXPOSE 4200

CMD ["npm", "start"]
