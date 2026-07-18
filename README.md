# CuidaPest — Controle Parental via VPN

Aplicação de controle parental que funciona como um proxy DNS + HTTP transparente via WireGuard. O filho conecta o celular à VPN e a aplicação bloqueia os domínios configurados pelo responsável — tanto em HTTP quanto HTTPS.

---

## Como funciona

```
Celular do filho
    │  WireGuard VPN
    ▼
Servidor (Linux Mint)
    ├── Porta 53 UDP → DNS server (porta 5353) — bloqueia domínios por NXDOMAIN
    └── Porta 80 TCP → Proxy HTTP (porta 3000)  — bloqueia e encaminha tráfego HTTP
```

---

## Pré-requisitos

- Node.js 18+
- Docker e Docker Compose
- WireGuard instalado

```bash
# Instalar WireGuard no Linux Mint / Ubuntu
sudo apt update && sudo apt install wireguard -y
sudo modprobe wireguard
```

---

## 1. Instalação

```bash
npm install
```

---

## 2. Configurar o `.env`

Copie o `.env.example` e preencha os campos obrigatórios:

```bash
cp .env.example .env
```

### Campos que precisam de ação:

**`WG_SERVER_PUBLIC_KEY`** — chave pública do servidor WireGuard.
Derive a partir da chave privada que está no `wg0.conf`:

```bash
# Substitua pela PrivateKey que está na seção [Interface] do wg0.conf
echo 'SUA_PRIVATE_KEY_AQUI' | wg pubkey
```

Cole o resultado no `.env`:
```
WG_SERVER_PUBLIC_KEY=resultado_do_comando_acima
```

**`SERVER_ENDPOINT`** — endereço que o celular usará para se conectar ao servidor.

- **Teste na mesma rede WiFi:** use o IP local da sua máquina
  ```bash
  ip route get 1.1.1.1 | awk '{print $7; exit}'
  ```
  Exemplo: `SERVER_ENDPOINT=192.168.1.10:56571`

- **Teste via internet:** deixe vazio — o app detecta o IP público automaticamente.
  ```
  SERVER_ENDPOINT=
  ```

---

## 3. Subir o banco de dados

```bash
docker compose up -d
```

Aguarde alguns segundos e rode as migrations:

```bash
npm run migration:run
```

---

## 4. Subir a interface WireGuard

> Precisa de privilégios root. O `wg0.conf` já está configurado com as regras de redirecionamento de tráfego.

```bash
sudo wg-quick up ./wg0.conf
```

Para verificar se subiu corretamente:
```bash
sudo wg show
```

Para derrubar quando terminar os testes:
```bash
sudo wg-quick down ./wg0.conf
```

---

## 5. Iniciar a aplicação

```bash
npm run start:dev
```

A aplicação inicia dois serviços simultaneamente:
- **API REST** na porta `3000`
- **Servidor DNS** na porta `5454` (UDP)

---

## 6. Testar o fluxo completo

### 6.1 Criar conta de responsável

```http
POST http://localhost:3000/user
Content-Type: application/json

{
  "name": "João Responsável",
  "email": "joao@teste.com",
  "password": "Senha@123",
  "passwordConfirmation": "Senha@123",
  "phoneNumber": "(11) 99999-9999",
  "birthdate": "01/01/1990",
  "userType": "RESPONSIBLE",
  "isTermsAccepted": true
}
```

### 6.2 Verificar e-mail (OTP)

O e-mail chega no [Mailtrap](https://mailtrap.io). Use o OTP recebido:

```http
POST http://localhost:3000/auth/verify/{otp}/userId/{userId}
```

### 6.3 Login

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "joao@teste.com",
  "password": "Senha@123"
}
```

Guarde o `access_token` retornado.

### 6.4 Criar perfil de filho (dependente)

Use o `responsibleKey` que vem no perfil do responsável (`GET /user/profile`):

```http
POST http://localhost:3000/user
Content-Type: application/json

{
  "name": "Filho Teste",
  "email": "filho@teste.com",
  "password": "Senha@123",
  "passwordConfirmation": "Senha@123",
  "phoneNumber": "(11) 88888-8888",
  "birthdate": "01/01/2012",
  "userType": "DEPENDENT",
  "responsibleKey": "CHAVE_DO_RESPONSAVEL",
  "isTermsAccepted": true
}
```

Ao criar o dependente, a aplicação automaticamente:
1. Gera um par de chaves WireGuard para o filho
2. Adiciona o peer no `wg0.conf`
3. Gera um QR code em `src/qr_codes/QRCode_Filho Teste.png`

### 6.5 Conectar o celular

Abra o QR code gerado (`src/qr_codes/`) e escaneie com o app **WireGuard** no celular.

> **Atenção:** após adicionar um novo peer, o WireGuard precisa ser recarregado:
> ```bash
> sudo wg-quick down ./wg0.conf && sudo wg-quick up ./wg0.conf
> ```

### 6.6 Bloquear um site

Com o celular conectado à VPN, bloqueie um domínio pelo perfil do filho:

```http
PATCH http://localhost:3000/user
Authorization: Bearer SEU_TOKEN
Content-Type: application/json

{
  "blockedSites": ["youtube.com", "instagram.com"]
}
```

Tente acessar `youtube.com` no celular — a conexão deve falhar.

---

## Documentação da API

Com a aplicação rodando, acesse o Swagger:

```
http://localhost:3000/api
```

---

## Geração de migrations

```bash
npm run migration:generate --name=NomeDaMigration
npm run migration:run
```

---

## Testes unitários

```bash
npm run test
```

---

## Deploy em VPS (Produção)

Para funcionar como produto real, o servidor precisa de IP público — o celular precisa alcançar o servidor de qualquer rede, não apenas do WiFi local.

### Provedores recomendados

| Provedor | Plano mínimo | Observação |
|---|---|---|
| [Hetzner](https://www.hetzner.com/cloud) | €4/mês (CX22) | Melhor custo-benefício |
| [DigitalOcean](https://www.digitalocean.com) | $6/mês (Droplet básico) | Interface simples |
| [Oracle Cloud](https://www.oracle.com/cloud/free/) | Gratuito (Always Free) | VM ARM, requer cadastro |
| [Vultr](https://www.vultr.com) | $6/mês | Datacenter em São Paulo |

Crie um servidor com **Ubuntu 22.04 ou Debian 12**, mínimo 1 vCPU e 1 GB RAM.

---

### 1. Acesso inicial ao VPS

```bash
ssh root@IP_DO_VPS
```

---

### 2. Instalar dependências

```bash
# Atualizar sistema
apt update && apt upgrade -y

# WireGuard
apt install wireguard -y

# Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install nodejs -y

# Docker e Docker Compose
apt install docker.io docker-compose-plugin -y
systemctl enable --now docker
```

---

### 3. Clonar e instalar o projeto

```bash
git clone https://github.com/SEU_USUARIO/cuida-pest.git
cd cuida-pest
npm install
```

---

### 4. Configurar o `.env`

```bash
cp .env.example .env
nano .env
```

Diferenças em relação ao ambiente local:

```env
# Deixe vazio — o app detecta o IP público automaticamente
SERVER_ENDPOINT=

# Use o IP público do VPS ou o domínio
CURRENT_URL=http://IP_DO_VPS:3000
```

> O `WG_SERVER_PUBLIC_KEY` deve ser derivado da chave privada que está em `wg0.conf`:
> ```bash
> grep PrivateKey wg0.conf | awk '{print $3}' | wg pubkey
> ```

---

### 5. Liberar a porta WireGuard no firewall do VPS

A maioria dos provedores tem um firewall externo. Libere a porta UDP 56571:

```bash
# UFW (se ativo)
ufw allow 56571/udp
ufw allow 3000/tcp

# Ou via iptables
iptables -I INPUT -p udp --dport 56571 -j ACCEPT
iptables -I INPUT -p tcp --dport 3000 -j ACCEPT
```

No painel do provedor (DigitalOcean, Hetzner etc.), verifique se há um **Firewall / Security Group** bloqueando as portas e libere UDP 56571 e TCP 3000.

---

### 6. Subir o banco e rodar migrations

```bash
docker compose up -d
sleep 5
npm run migration:run
```

---

### 7. Subir o WireGuard

```bash
sudo wg-quick up ./wg0.conf
sudo wg show  # confirmar que está ativo
```

---

### 8. Rodar a aplicação em produção com PM2

```bash
npm install -g pm2

npm run build
pm2 start dist/src/main.js --name cuida-pest
pm2 save
pm2 startup  # configura para iniciar no boot
```

Para ver os logs em tempo real:
```bash
pm2 logs cuida-pest
```

---

### 9. Manter WireGuard ativo no boot

```bash
systemctl enable wg-quick@wg0
```

> **Atenção:** o arquivo `wg0.conf` precisa estar em `/etc/wireguard/wg0.conf` para o systemd encontrá-lo:
> ```bash
> cp wg0.conf /etc/wireguard/wg0.conf
> chmod 600 /etc/wireguard/wg0.conf
> ```

---

### Verificação final

Após o deploy, crie um dependente pela API (`http://IP_DO_VPS:3000/api`). O QR code gerado terá o IP público do VPS como endpoint — o celular consegue conectar de qualquer rede (WiFi, 4G, etc.).

---

## Solução de problemas

### Porta 3000 já está em uso

Acontece quando o processo anterior não encerrou corretamente (ex: `Ctrl+C` não foi suficiente).

```bash
# Mata tudo que estiver ocupando a porta 3000
fuser -k 3000/tcp
```

Para verificar quem está usando antes de matar:
```bash
ss -tlnp | grep :3000
```
