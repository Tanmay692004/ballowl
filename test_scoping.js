async function run() {
  try {
    console.log("Hitting recommendation endpoint...");
    const start = Date.now();
    const res = await fetch("http://localhost:3000/api/assistant/recommendation");
    const data = await res.json();
    console.log("GitHub User:", data.githubUser);
    console.log("GitHub Events Count:", data.githubEvents?.length);
    console.log("GitHub Events Actors:", data.githubEvents?.map(e => e.actor__login));
    console.log("GitHub Repositories Count:", data.githubRepositories?.length);
    console.log("GitHub Repositories Owner Logins:", data.githubRepositories?.map(r => r.owner__login));
    console.log(`Success in ${Date.now() - start}ms`);
  } catch (err) {
    console.error("Error:", err.message);
  }
}

run();
