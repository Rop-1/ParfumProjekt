var scentoOrigin = "https://www.scento.com"

async function feltoltes() {
    try {
        for (var parfum of parfumok) {
            var response = await fetch("https://reeldev.hu/api/6b0fc68a73c84968578904/mgt-parfumok", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(parfum)
            })
            var data = await response.json()
            if (data.message !== "Data created") {
                throw new Error(data.message)
            }
        }
        alert("Sikeres feltöltés")
    } catch (error) {
        console.error(error)
    }
}
