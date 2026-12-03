# AI Customer Support — Frontend

Interface demonstrativa para selecionar um usuário, escolher um pedido e conversar com o assistente de atendimento.

## Rodar localmente

1. Inicie a API na porta `4004` com `PORT=4004`. Siga as instruções de instalação e seed no [repositório do backend](https://github.com/luan-services/ai-customer-support).
2. Crie um arquivo `.env.local` na raiz deste projeto com o endereço da API.

   ```dotenv
   NEXT_PUBLIC_API_URL=http://localhost:4004
   ```

3. Com Node.js 20.9 ou superior, rode na raiz do frontend.

   ```bash
   npm ci
   npm run dev
   ```

4. Abra [http://localhost:3000](http://localhost:3000).
