import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { Game, LOBBY_ROOM } from './Game';
import { Leaderboard } from './Leaderboard';
import { PlayerInput, CraftRequest, PlaceRequest, CastRequest, TillRequest, PlantRequest, TradeRequest, EatRequest, EquipRequest, ChatRequest, ChestOpenRequest, ChestMoveRequest, FuelRequest, DropRequest, JoinRequest, MarketSellRequest } from '@io-game/shared';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: '*' },
  // Use websocket transport only - faster and simpler than polling fallback
  transports: ['websocket'],
});

// ── Weekly leaderboard ─────────────────────────────────────────────────────
// Saved to disk so a restart or deploy doesn't wipe the week. Defaults to
// server/data/leaderboard.json (git-ignored); LEADERBOARD_FILE overrides it.
const leaderboard = new Leaderboard(
  process.env.LEADERBOARD_FILE ?? path.join(__dirname, '../data/leaderboard.json'),
);
leaderboard.start();

app.get('/api/leaderboard', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(leaderboard.snapshot());
});

// ── Static serving ────────────────────────────────────────────────────────────
// In production, the Vite build output is served from here.
// In development, Vite's dev server runs separately (see npm run dev at root).
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// ── Game ──────────────────────────────────────────────────────────────────────
const game = new Game(io);
game.leaderboard = leaderboard;
// Dev-only time acceleration for watching bots play out a full tool
// progression without actually waiting for it — scales movement, hunger,
// crafting, the day/night cycle, everything (see Game.step). Leave unset for
// real time; e.g. GAME_SPEED=8 to run the whole simulation 8x faster.
const GAME_SPEED = Number(process.env.GAME_SPEED ?? 1);
game.start(Number.isFinite(GAME_SPEED) && GAME_SPEED > 0 ? GAME_SPEED : 1);

// Server-simulated players, so the world isn't empty with nobody online.
// Set BOT_COUNT=0 to run without them.
const BOT_COUNT = Number(process.env.BOT_COUNT ?? 4);
if (Number.isFinite(BOT_COUNT) && BOT_COUNT > 0) game.addBots(BOT_COUNT);

// ── Sockets ───────────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[Socket] Connected: ${socket.id}`);
  // Not a player yet — sits in the lobby room and gets the menu-screen
  // preview broadcast (see Game.ts's broadcastPreview) until it joins.
  socket.join(LOBBY_ROOM);

  socket.on('join', (req: JoinRequest) => {
    socket.leave(LOBBY_ROOM);
    // Shaped like JoinRequest ({ name, look?, loadout? }), but it's still untrusted —
    // a non-string name falls back to '' (→ 'Anonymous'), the look is
    // sanitized inside ServerPlayer, and addPlayer looks the loadout up.
    game.addPlayer(socket, typeof req?.name === 'string' ? req.name : '', req?.look, req?.loadout);
  });

  socket.on('input', (input: PlayerInput) => {
    game.handleInput(socket.id, input);
  });

  socket.on('craft', (req: CraftRequest) => {
    game.handleCraft(socket.id, req);
  });

  socket.on('place', (req: PlaceRequest) => {
    game.handlePlace(socket.id, req);
  });

  socket.on('cast', (req: CastRequest) => {
    game.handleCast(socket.id, req);
  });

  socket.on('reel', () => {
    game.handleReel(socket.id);
  });

  socket.on('till', (req: TillRequest) => {
    game.handleTill(socket.id, req);
  });

  socket.on('water', () => {
    game.handleWater(socket.id);
  });

  socket.on('plant', (req: PlantRequest) => {
    game.handlePlant(socket.id, req);
  });

  socket.on('eat', (req: EatRequest) => {
    game.handleEat(socket.id, req);
  });

  socket.on('trade', (req: TradeRequest) => {
    game.handleTrade(socket.id, req);
  });

  socket.on('marketSell', (req: MarketSellRequest) => {
    if (!req || typeof req !== 'object') return;
    game.handleMarketSell(socket.id, req);
  });

  socket.on('equip', (req: EquipRequest) => {
    game.handleEquip(socket.id, req);
  });

  socket.on('chestOpen', (req: ChestOpenRequest) => {
    game.handleChestOpen(socket.id, req);
  });

  socket.on('fuel', (req: FuelRequest) => {
    if (!req || typeof req !== 'object') return;
    game.handleFuel(socket.id, req);
  });

  socket.on('chestMove', (req: ChestMoveRequest) => {
    game.handleChestMove(socket.id, req);
  });

  socket.on('drop', (req: DropRequest) => {
    game.handleDrop(socket.id, req);
  });

  socket.on('chestClose', () => {
    game.handleChestClose(socket.id);
  });

  // The full resource list, so the client can get the map view ready
  // before M is first pressed (see Game.mapResources).
  socket.on('mapResources', (ack: unknown) => {
    if (typeof ack !== 'function') return;
    const resources = game.mapResources(socket.id);
    if (resources) ack(resources);
  });

  socket.on('chat', (req: ChatRequest) => {
    game.handleChat(socket.id, req);
  });

  socket.on('disconnect', () => {
    game.removePlayer(socket.id);
    console.log(`[Socket] Disconnected: ${socket.id}`);
  });
});

// Save the leaderboard on the way down (systemctl restart sends SIGTERM).
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(signal, () => {
    game.stop();
    leaderboard.stop();
    process.exit(0);
  });
}

// ── Listen ────────────────────────────────────────────────────────────────────
const PORT = Number(process.env.PORT) || 3000;
httpServer.listen(PORT, () => {
  console.log(`\n🌍 Server listening on http://localhost:${PORT}`);
  console.log(`   Mode: ${process.env.NODE_ENV ?? 'development'}\n`);
});
