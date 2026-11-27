lordre des middelware que le requet passe

dabord on la les middelware globaux :

1.requestId, ki identifie les requetes manaam joxee identifier bu unique a chaque requet

2.httplogger, ki donnes les rog de la requets

3. helmet ki donne les entete de la requete
4. cors aussi pour gerer les autorisations
5. exprese json ki lit les reponse en en remplissant aussi requestbody.
6. createRatelimite imites pour limites les requetts par minitue

les middalware routeurs:

1.registre limites: pour limiter les requetes quon a le droit de faire par des minitue defini

2.validatebody : pour veille sur les donnes kil sois propre sinon daniouy afficher erreur

authentificate :  on la declare apres les routes public car il verifie si on est connecter

{ "name :    "awa",

 "email" : "awa@exemple.com",

 "passeword": "passer1234",

"passeword_confirmation": "passe123"

},

pour cette requette donner les valeurs recu par authservices.registre ();

```typescript
export const resetPasswordSchema = z
  .object({
    token: z.string().min(32).max(256),
    password: passwordSchema,
    password_confirmation: z.string(),
  })
  .superRefine(passwordsMatch)
```

expliquer ce ki arrive au champ roles et pourquoi le champs reste apprenant :  parce que le roles ne fait pas partie  zod le ignore. et dans authservices sur objet createuser on le donne learner par defaut donc forcement le personne ki inscrire via le formulaire est forcement apprenant.

apres une inscriptions reussi on ecrit dans 4 table normalment: cest 4 table sont users, refreshtokens, onetimetokens  et aussi auth_audit_events

users(on crypte le mot de passe)

onetimetoken(token hash)

pourquoi find binde mail ne suiffit pas pour carrantir liniciter du mail et kel autres protections exsiste et kel efreur produuis:

parce que cette verification de findby ne suiffit pas ndakh si deux personne se inscrire en meme temps avec je pense que ca passera car auth services verifie si le mail existe dans le base si oui on retourne 409 ki veux dire k la mail existe, cette verifications verifie dans le base mais exemple si deux requette arrive en meme temps avec le meme mail le find bye ne peuv ps le gerer cest pour ca que on le gere depuis la migrations  avec indexiation

apres une inscriptions reussit le terminale dois afficher un log strcuturee contenant uniquement:  -lidentifiant du compte -le nom du compte -le message nouveau compte cree.

contrainte : -aucun log si linscriptions echoue -acun mot de passe, email, jetont dans ce log -utilse le logger du projets pas de console.log

cree un endpoint  get/api/top/ rang le rang c un parametre ki retourne le top rang des etidiants ki suivents le plus de cours

contrainte :rang est un entiers positives inferieur ou egal a 10.

le resultat dois afficher :le nom de letudiant lemail et le nombre de fois inscrires table enrollment et user




4. Les modifications

inscription.schema.ts : ajoute

ts
export const rangParamsSchema = z.object({
  rang: z.coerce.number().int().min(1).max(10),
})

z.coerce.number() transforme le texte de l'adresse ("3") en nombre. Une valeur comme 0, 11, 3.5 ou abc donne une erreur 400.

inscription.repository.ts : vérifie les imports, puis ajoute la méthode

ts
import { QueryTypes } from 'sequelize'
import { sequelize } from '../../database/sequelize.js'
ts
  classerEtudiantsParInscriptions(rang: number) {
    return sequelize.query<{ name: string; email: string; nombre_inscriptions: number }>(
      `SELECT u.name, u.email, COUNT(e.id) AS nombre_inscriptions        FROM enrollments e        JOIN users u ON u.id = e.user_id        GROUP BY u.id, u.name, u.email        ORDER BY nombre_inscriptions DESC, u.name ASC        LIMIT :rang`,
      { replacements: { rang }, type: QueryTypes.SELECT },
    )
  }

inscription.service.ts : ajoute dans la classe

ts
  async topEtudiants(rang: number) {
    const classement = await this.inscriptions.classerEtudiantsParInscriptions(rang)
    return classement.map((etudiant) => ({
      name: etudiant.name,
      email: etudiant.email,
      nombre_inscriptions: Number(etudiant.nombre_inscriptions),
    }))
  }

Le Number(...) est nécessaire : MySQL peut renvoyer un compte sous forme de texte.

inscription.controller.ts : ajoute dans l'objet

ts
  async topEtudiants(request: Request, response: Response) {
    const { rang } = request.validated?.params as { rang: number }
    return sendSuccess(response, await service.topEtudiants(rang))
  },

inscription.routes.ts : ajoute rangParamsSchema à l'import du schéma, puis

ts
inscriptionRouter.get(
  '/top/:rang',
  authenticate,
  authorize('teacher', 'admin'),
  validateParams(rangParamsSchema),
  asyncHandler(InscriptionController.topEtudiants),
)

Un choix à confirmer avec ton coach

Le sujet ne dit pas qui a le droit d'appeler cette route. J'ai mis authorize('teacher', 'admin'), parce que la réponse contient des emails d'étudiants : un apprenant ne devrait pas pouvoir les lire. Si le coach veut une route ouverte à tout utilisateur connecté, retire la ligne authorize(...). S'il la veut publique, retire aussi authenticate.

Pour tester

Il faut des étudiants avec un nombre d'inscriptions différent (par exemple 3, 2 et 1).

GET http://localhost:3000/api/top/3

Attendu : 200.

json
{
  "success": true,
  "data": [
    { "name": "Awa Diop", "email": "awa@test.com", "nombre_inscriptions": 3 },
    { "name": "Moussa Fall", "email": "moussa@test.com", "nombre_inscriptions": 2 },
    { "name": "Fatou Sow", "email": "fatou@test.com", "nombre_inscriptions": 1 }
  ],
  "request_id": "…"
}
