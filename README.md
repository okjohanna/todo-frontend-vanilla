## Hajusrakendused | KTA25 | Johanna Okas

Eesmärk: Ülesannete nimekirja klientrakenduse ühendamine server-rakendusega (REST API)

---
Kasutades Insomnia HTTP graafilist tööriista tegin olemasolevasse server-rakendusse kasutaja ning proovisin läbi erinevad päringud ülesannete lisamiseks, muutmiseks, kuvamiseks, kustutamiseks.

Seejärel lisasin JavaScript koodile HTTP päringud, mis saadaksid andmed serverisse nii kui ülesandeid muudetakse/lisatakse/kustutatakse.

Back-end ja front-end on ühendatud brauseri sisseehitatud fetch() API-ga, ilma teegita.

**Baas-URL ja autentimine** on  `api()` abifunktsioonis main.js failis, mis koostab `fetch(API + path, ...)` kutse, kus `API = 'http://demo2.z-bit.ee'`, seab `Content-Type: application/json` ning loeb tokeni `localStorage`-ist, et lisada päis `Authorization: Bearer <token>`.

**Sisselogimine** kasutab `fetch()` kutset, mis saadab POST-päringu aadressile `/users/get-token` sisuga `{username, password}` (bearer-tokenit veel pole), ning salvestab seejärel `data.access_token` väärtuse `localStorage`-isse.

**Ülesannetega** seotud tegevuste jaoks on abifunktsioonid vastava HTTP päringu meetodi, URL-i ja sisuga.