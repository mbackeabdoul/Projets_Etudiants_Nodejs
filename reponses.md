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
