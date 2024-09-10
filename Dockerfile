FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json .
COPY yarn*.lock .
RUN yarn install
#RUN yarn install && npm install --global serve
COPY . .
RUN yarn build:staging
#ENTRYPOINT ["serve", "-s", "build"]

FROM nginx:1.27
WORKDIR /usr/share/nginx/html
RUN rm -rf ./*
#COPY --from=builder /app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/build .
ENTRYPOINT ["nginx", "-g", "daemon off;"]