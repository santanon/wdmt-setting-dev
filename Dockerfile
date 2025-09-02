FROM AWS_ACCOUNT.dkr.ecr.ap-southeast-1.amazonaws.com/node18-alpine

WORKDIR /app

COPY package*.json ./

COPY tsconfig.json ./

RUN npm install

COPY src ./src

# CMD ["npx", "ts-node", "src/main.ts"]
RUN npm uninstall tsc
RUN npm install -D typescript
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/main.js"]
# CMD ["npx", "ts-node", "src/main.ts"]