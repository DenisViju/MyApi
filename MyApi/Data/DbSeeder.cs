
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Hosting;
using MyApi.Models;
using MyApi.Services.Interfaces;

namespace MyApi.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(
            AplicatieDbContext context,
            IPasswordService passwordService,
            IConfiguration configuration,
            IWebHostEnvironment environment)
        {
            if (!await context.Categorii.AnyAsync())
            {
                var categorii = new List<Categorie>
                {
                    new Categorie { Nume = "Electronice" },
                    new Categorie { Nume = "Alimentare" },
                    new Categorie { Nume = "Imbracaminte" },
                    new Categorie { Nume = "Casa si gradina" },
                    new Categorie { Nume = "Carti" },
                    new Categorie { Nume = "Sport" }
                };

                await context.Categorii.AddRangeAsync(categorii);
                await context.SaveChangesAsync();

                var produse = new List<Produs>
                {
                    // Electronice
                    new Produs { Nume = "Laptop", Descriere = "Laptop performant, potrivit pentru activitati profesionale, studiu, multitasking si divertisment.", Pret = 3500, Stoc = 15, CategorieId = categorii[0].Id },
                    new Produs { Nume = "Telefon", Descriere = "Smartphone modern, cu design elegant, functii utile si performanta potrivita utilizarii zilnice.", Pret = 2200, Stoc = 20, CategorieId = categorii[0].Id },
                    new Produs { Nume = "Casti wireless", Descriere = "Casti fara fir, confortabile, ideale pentru muzica, apeluri telefonice si activitati zilnice.", Pret = 250, Stoc = 40, CategorieId = categorii[0].Id },
                    new Produs { Nume = "Mouse", Descriere = "Mouse ergonomic, usor de utilizat, potrivit pentru birou, studiu si navigare pe calculator.", Pret = 80, Stoc = 60, CategorieId = categorii[0].Id },
                    new Produs { Nume = "Tastatura mecanica", Descriere = "Tastatura mecanica rezistenta, cu taste precise, potrivita pentru gaming si activitati de birou.", Pret = 320, Stoc = 35, CategorieId = categorii[0].Id },
                    new Produs { Nume = "Monitor 27 inch", Descriere = "Monitor de 27 inch, ideal pentru productivitate, vizionarea continutului multimedia si gaming.", Pret = 1100, Stoc = 18, CategorieId = categorii[0].Id },

                    // Alimentare
                    new Produs { Nume = "Paine", Descriere = "Paine proaspata, cu textura pufoasa si gust placut, potrivita pentru mesele zilnice.", Pret = 5, Stoc = 100, CategorieId = categorii[1].Id },
                    new Produs { Nume = "Lapte", Descriere = "Lapte potrivit pentru consum zilnic, micul dejun, cafea si prepararea deserturilor.", Pret = 7.5M, Stoc = 100, CategorieId = categorii[1].Id },
                    new Produs { Nume = "Cafea boabe 1kg", Descriere = "Cafea boabe atent selectionata, cu aroma intensa, ideala pentru prepararea cafelei acasa.", Pret = 55, Stoc = 50, CategorieId = categorii[1].Id },
                    new Produs { Nume = "Ciocolata", Descriere = "Ciocolata delicioasa, potrivita pentru momentele de rasfat sau pentru un desert dulce.", Pret = 12, Stoc = 80, CategorieId = categorii[1].Id },
                    new Produs { Nume = "Ulei de masline", Descriere = "Ulei de masline potrivit pentru salate, gatit si prepararea diverselor retete culinare.", Pret = 35, Stoc = 45, CategorieId = categorii[1].Id },

                    // Imbracaminte
                    new Produs { Nume = "Tricou", Descriere = "Tricou confortabil, realizat din material placut la atingere, potrivit pentru tinutele de zi cu zi.", Pret = 60, Stoc = 50, CategorieId = categorii[2].Id },
                    new Produs { Nume = "Blugi", Descriere = "Blugi cu design modern, usor de asortat si potriviti pentru tinute casual.", Pret = 180, Stoc = 30, CategorieId = categorii[2].Id },
                    new Produs { Nume = "Geaca de iarna", Descriere = "Geaca de iarna calduroasa, conceputa pentru confort si protectie in zilele reci.", Pret = 450, Stoc = 20, CategorieId = categorii[2].Id },
                    new Produs { Nume = "Sepci", Descriere = "Sepci casual, potrivite pentru protectie solara si completarea tinutelor de zi cu zi.", Pret = 45, Stoc = 40, CategorieId = categorii[2].Id },

                    // Casa si gradina
                    new Produs { Nume = "Set unelte gradina", Descriere = "Set de unelte practice pentru plantare, ingrijirea florilor si intretinerea gradinii.", Pret = 220, Stoc = 25, CategorieId = categorii[3].Id },
                    new Produs { Nume = "Lampa de birou", Descriere = "Lampa de birou cu design modern, ideala pentru iluminarea spatiului de lucru sau studiu.", Pret = 90, Stoc = 35, CategorieId = categorii[3].Id },
                    new Produs { Nume = "Covor living", Descriere = "Covor decorativ pentru living, potrivit pentru crearea unui ambient placut si confortabil.", Pret = 380, Stoc = 15, CategorieId = categorii[3].Id },

                    // Carti
                    new Produs { Nume = "Roman istoric", Descriere = "Roman captivant, cu personaje si evenimente inspirate din diferite perioade istorice.", Pret = 45, Stoc = 30, CategorieId = categorii[4].Id },
                    new Produs { Nume = "Carte de programare", Descriere = "Carte dedicata programarii, utila pentru invatarea conceptelor informatice si dezvoltarea abilitatilor practice.", Pret = 120, Stoc = 25, CategorieId = categorii[4].Id },
                    new Produs { Nume = "Atlas geografic", Descriere = "Atlas geografic cu informatii despre tari, continente si caracteristicile geografice ale lumii.", Pret = 95, Stoc = 20, CategorieId = categorii[4].Id },

                    // Sport
                    new Produs { Nume = "Minge fotbal", Descriere = "Minge de fotbal potrivita pentru antrenamente, jocuri recreative si activitati sportive.", Pret = 75, Stoc = 40, CategorieId = categorii[5].Id },
                    new Produs { Nume = "Saltea yoga", Descriere = "Saltea confortabila si antiderapanta, ideala pentru yoga, stretching si exercitii fizice.", Pret = 130, Stoc = 30, CategorieId = categorii[5].Id },
                    new Produs { Nume = "Gantere reglabile", Descriere = "Gantere reglabile, potrivite pentru antrenamente de forta si exercitii fizice efectuate acasa.", Pret = 300, Stoc = 20, CategorieId = categorii[5].Id }
                };

                await context.Produse.AddRangeAsync(produse);
                await context.SaveChangesAsync();
            }

            var categorieElectronice = await context.Categorii
                .FirstOrDefaultAsync(c => c.Nume == "Electronice");

            if (categorieElectronice == null)
            {
                categorieElectronice = new Categorie
                {
                    Nume = "Electronice"
                };

                context.Categorii.Add(categorieElectronice);
                await context.SaveChangesAsync();
            }

            var produsTest = await context.Produse
                .FirstOrDefaultAsync(
                    p => p.Nume == "Produs test stergere imagini");

            if (produsTest == null)
            {
                produsTest = new Produs
                {
                    Nume = "Produs test stergere imagini",
                    Descriere = "Produs folosit pentru testarea stergerii imaginilor.",
                    Pret = 100,
                    Stoc = 10,
                    CategorieId = categorieElectronice.Id
                };

                context.Produse.Add(produsTest);
                await context.SaveChangesAsync();
            }

            bool areImagini = await context.ImaginiProduse
                .AnyAsync(i => i.ProdusId == produsTest.Id);

            if (!areImagini)
            {
                string webRootPath = environment.WebRootPath
                    ?? Path.Combine(environment.ContentRootPath, "wwwroot");

                string directorImagini = Path.Combine(
                    webRootPath,
                    "images",
                    "products");

                string imagineSursa = Path.Combine(
                    directorImagini,
                    "laptop.webp");

                if (!File.Exists(imagineSursa))
                {
                    throw new FileNotFoundException(
                        "Imaginea folosita pentru seed nu a fost gasita.",
                        imagineSursa);
                }

                Directory.CreateDirectory(directorImagini);

                var imagini = new List<ImagineProdus>();

                for (int i = 0; i < 3; i++)
                {
                    string numeFisier = $"{Guid.NewGuid()}.webp";

                    string caleFisier = Path.Combine(
                        directorImagini,
                        numeFisier);

                    File.Copy(imagineSursa, caleFisier);

                    imagini.Add(new ImagineProdus
                    {
                        ImagineUrl = $"/images/products/{numeFisier}",
                        EstePrincipala = i == 0,
                        ProdusId = produsTest.Id
                    });
                }

                await context.ImaginiProduse.AddRangeAsync(imagini);
                await context.SaveChangesAsync();
            }

            var adminUsername = configuration["Admin:Username"];
            var adminPassword = configuration["Admin:Password"];

            if (string.IsNullOrWhiteSpace(adminUsername))
            {
                throw new InvalidOperationException(
                    "Lipseste configuratia Admin:Username din User Secrets.");
            }

            if (string.IsNullOrWhiteSpace(adminPassword))
            {
                throw new InvalidOperationException(
                    "Lipseste configuratia Admin:Password din User Secrets.");
            }

            var admin = await context.Users
                .FirstOrDefaultAsync(u => u.Username == adminUsername);

            bool modificari = false;

            if (admin == null)
            {
                var passwordHash =
                    passwordService.HashPassword(adminPassword);

                admin = new User
                {
                    Username = adminUsername,
                    PasswordHash = passwordHash,
                    Role = "Admin"
                };

                context.Users.Add(admin);
                modificari = true;
            }
            else
            {
                if (admin.Role != "Admin")
                {
                    admin.Role = "Admin";
                    modificari = true;
                }

                if (!passwordService.VerifyPassword(
                    adminPassword,
                    admin.PasswordHash))
                {
                    admin.PasswordHash =
                        passwordService.HashPassword(adminPassword);

                    modificari = true;
                }
            }

            if (modificari)
            {
                await context.SaveChangesAsync();
            }
        }
    }
}
