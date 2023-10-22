FROM node:18
WORKDIR /fuelserver
#Set PATH /app/node_modules/.bin
ENV PATH /fuelserver/node_modules/.bin:$PATH
#Copy package.json in the image
COPY package.json ./
COPY package.json .
RUN npm install
COPY . .
EXPOSE 8050 8085
CMD [ "node", "dist/index.js" ]
