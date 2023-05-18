/**
 *  In dieser Datei schreiben wir einen Controller, der Webrequests von
 *  dem in "app.ts" definierten Webserver beantwortet. Die Methoden werden
 *  in "app.ts" mit einer entsprechenden Webroute verknüpft.
 *  Jede Methode, die mit einer Webroute verknüpft wird, muss einen
 *  "Request" (was angefragt wird) und eine "response" (was unser Server antwortet)
 *  entgegennehmen.
 *  *Wichtig ist, dass jede Response zeitgemäß abgeschlossen wird*, z.B. via 
 *  response.send(...data...)
 *  oder response.end()
 */
import { Request, Response } from 'express';

export class ApiController {
  public getInfo(request: Request, response: Response): void {
    response.status(200);
    response.send('ok');
  }

  public getNameInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      firstName: 'Max',
      lastName: 'Mustermann'
    });
  }
  
  public getMattesKrausInfo(req: Request, resp: Response): void {
    resp.status(200);
    resp.send({
      firstName: 'Mattes',
      lastName: 'Kraus'
    });
  }

  public getBjarneKlarInfo(req: Request, resp: Response): void {
    resp.status(200);
    resp.send({
      firstName: 'Bjarne',
      lastName: 'Klar'
    });
  }

  public getArissaPowellTeraoInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      firstName: 'Arissa',
      lastName: 'Powell Terao'
    });
  }

  public getHelenMagelInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      firstName: 'Helen',
      lastName: 'Magel',
      optionalAttribut: 'Informatikstudent | 5tes Semester'
    });
  }

  public getAnnalenaGerweckInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      firstName: 'Annalena',
      lastName: 'Gerweck'
    });
  }

  public getJonasSchmidtInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      firstName: 'Jonas',
      lastName: 'Schmidt'
    });
  }

  // generate a session_id (UUID4) and store it in the db. afterwards return session info.
  //should only work if no other valid session bound to the email exist.
  public getNewSessionID(req: Request, resp: Response): void {
    resp.status(200);
    console.log(req);
    resp.send({
      session_id: '15b6c0ba-18cb-4e28-9069-a550c716b42f',
      email: 'test@example.com'
    });
  }

  public postNameInfo(request: Request, response: Response): void {
    console.log(request.params.id);
    console.log(request.body.requestedName);
    response.status(200);
    response.send('ok');
  }


}
