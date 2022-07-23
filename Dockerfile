FROM node:16.14.0-alpine3.15

WORKDIR /app
#Set PATH /app/node_modules/.bin
ENV PATH /app/node_modules/.bin:$PATH
#Copy package.json in the image
COPY package.json ./
COPY package.json .
RUN npm install
COPY . .
EXPOSE 8000 8080
CMD [ "node", "index.js" ]
