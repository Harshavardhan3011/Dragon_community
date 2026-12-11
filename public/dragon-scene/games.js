(function () {
  if (new URLSearchParams(location.search).get("mode") !== "helix") return;
  document.body.classList.add("spiral");
  const steam = (id) => ({ cover: "https://cdn.cloudflare.steamstatic.com/steam/apps/" + id + "/library_600x900.jpg" });
  window.DU_DATA = { games: [
    { name: "Free Fire MAX", dev: "Garena", year: 2021, onStream: true, icon: "https://play-lh.googleusercontent.com/CHTegoh7kat0rwX0gsbqrAAepT4qYASGwJi-KyAdcxVlnQxN3pe4ahKNe6lh4_vOCutj-oQp6rWRoBKiuxvdEw=s256" },
    { name: "Grand Theft Auto V", dev: "Rockstar Games", year: 2013, onStream: true, ...steam(271590) },
    { name: "Palworld", dev: "Pocketpair", year: 2024, onStream: true, ...steam(1623730) },
    { name: "Spider-Man Remastered", dev: "Insomniac Games", year: 2022, onStream: true, ...steam(1817070) },
    { name: "Spider-Man: Miles Morales", dev: "Insomniac Games", year: 2022, onStream: true, ...steam(1817190) },
  ] };
})();
