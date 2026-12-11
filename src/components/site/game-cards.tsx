import { ArrowUpRight, Gamepad2 } from "lucide-react";

const steam = (id: number) => ({
  image: `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/header.jpg`,
  url: `https://store.steampowered.com/app/${id}`,
});
const mobile = (pkg: string) => ({ image: "", url: `https://play.google.com/store/apps/details?id=${pkg}` });

const games = [
  { name: "Free Fire MAX", developer: "Garena", genre: "Battle royale", year: 2021, platforms: "Android, iOS", ...mobile("com.dts.freefiremax"), image: "https://play-lh.googleusercontent.com/CHTegoh7kat0rwX0gsbqrAAepT4qYASGwJi-KyAdcxVlnQxN3pe4ahKNe6lh4_vOCutj-oQp6rWRoBKiuxvdEw=s256" },
  { name: "Grand Theft Auto V", developer: "Rockstar Games", genre: "Open-world action", year: 2013, platforms: "PC, PlayStation, Xbox", ...steam(271590) },
  { name: "Palworld", developer: "Pocketpair", genre: "Survival", year: 2024, platforms: "PC, Xbox, PlayStation", ...steam(1623730) },
  { name: "Marvel's Spider-Man Remastered", developer: "Insomniac Games", genre: "Action adventure", year: 2022, platforms: "PC, PlayStation", ...steam(1817070) },
  { name: "Marvel's Spider-Man: Miles Morales", developer: "Insomniac Games", genre: "Action adventure", year: 2022, platforms: "PC, PlayStation", ...steam(1817190) },
  { name: "Battlegrounds Mobile India", developer: "Krafton", genre: "Battle royale", year: 2021, platforms: "Android, iOS", ...mobile("com.pubg.imobile"), image: "https://play-lh.googleusercontent.com/Yn_MSg1BJIQrTJI_nIxX7EaZ1ha_ICXsxw5QKBPBv96OAnwen98qu0hdEZ7zQsu-QzY7ceH0cshq-vQ8rBxSgg=s256" },
  { name: "Call of Duty: Mobile", developer: "Activision", genre: "Shooter", year: 2019, platforms: "Android, iOS", ...mobile("com.activision.callofduty.shooter"), image: "https://play-lh.googleusercontent.com/cKXlbU72_2wSXdjcD_zPWED3EVaaOQVqqHgiA9JoRQMprYen49arNUMTngcRc9UWLnv-ANT9gyQBDQpvAn61lg=s256" },
  { name: "Minecraft", developer: "Mojang Studios", genre: "Sandbox", year: 2011, platforms: "PC, mobile, consoles", ...mobile("com.mojang.minecraftpe"), image: "https://play-lh.googleusercontent.com/tI4StRSPVhpGJH5R013naszLUawOjao1ya8FvyaNO7XY_cJFHFqo1EFaEJv_7zz3rRJ5lEpLiw14ZqQLCOYc=s256" },
  { name: "Valorant", developer: "Riot Games", genre: "Tactical shooter", year: 2020, platforms: "PC, consoles", image: "https://upload.wikimedia.org/wikipedia/commons/f/fc/Valorant_logo_-_pink_color_version.svg", url: "https://playvalorant.com/" },
  { name: "Black Myth: Wukong", developer: "Game Science", genre: "Action RPG", year: 2024, platforms: "PC, PlayStation", ...steam(2358720) },
  { name: "Forza Horizon 5", developer: "Playground Games", genre: "Racing", year: 2021, platforms: "PC, consoles", ...steam(1551360) },
  { name: "Counter-Strike 2", developer: "Valve", genre: "Tactical shooter", year: 2023, platforms: "PC", ...steam(730) },
  { name: "Apex Legends", developer: "Respawn Entertainment", genre: "Battle royale", year: 2019, platforms: "PC, consoles", ...steam(1172470) },
  { name: "Elden Ring", developer: "FromSoftware", genre: "Action RPG", year: 2022, platforms: "PC, consoles", ...steam(1245620) },
  { name: "Cyberpunk 2077", developer: "CD Projekt Red", genre: "Open-world RPG", year: 2020, platforms: "PC, consoles", ...steam(1091500) },
  { name: "ARK: Survival Ascended", developer: "Studio Wildcard", genre: "Survival", year: 2023, platforms: "PC, consoles", ...steam(2399830) },
];

export function GameCards({ featured = false }: { featured?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {(featured ? games.slice(0, 5) : games).map((game) => (
        <a key={game.name} href={game.url} target="_blank" rel="noopener noreferrer" className="group overflow-hidden rounded-2xl border border-line bg-panel transition hover:border-ember">
          <div className="relative grid aspect-[2.15/1] place-items-center overflow-hidden bg-panel-2 text-ember">
            <Gamepad2 className="size-12 opacity-50" />
            {game.image ? <img src={game.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 size-full object-cover transition duration-300 group-hover:scale-105" /> : null}
          </div>
          <div className="p-5">
            <div className="flex items-start justify-between gap-3"><h3 className="font-display text-xl font-semibold">{game.name}</h3><ArrowUpRight className="size-4 shrink-0 text-ember" /></div>
            <p className="mt-2 text-sm text-muted">{game.developer} · {game.year} · {game.genre}</p>
            <p className="mt-2 text-xs text-dim">{game.platforms}</p>
          </div>
        </a>
      ))}
    </div>
  );
}
