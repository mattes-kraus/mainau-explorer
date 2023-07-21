import { Request, Response } from 'express';

export class NameController {

  // getters for satic information like names

  public getInfo(request: Request, response: Response): void {
    response.status(200);
    response.send('ok');
  }

  public getMattesKrausInfo(req: Request, resp: Response): void {
    resp.status(200);
    resp.send({
      first_name: 'Mattes',
      last_name: 'Kraus',
      semester: 4,
      course: 'B.Sc. Computer Science',
      email: 'mattes.kraus@uni-konstanz.de'
    });
  }

  public getBjarneKlarInfo(req: Request, resp: Response): void {
    resp.status(200);
    resp.send({
      first_name: 'Bjarne',
      last_name: 'Klar',
      semester: 6,
      course: 'B.Sc. Computer Science',
      email: 'leiv.klar@uni-konstanz.de'
    });
  }

  public getHelenMagelInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      first_name: 'Helen',
      last_name: 'Magel',
      semester: 5,
      course: 'B.Sc. Computer Science',
      email: 'helen.magel@uni-konstanz.de'
    });
  }

  public getAnnalenaGerweckInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      first_name: 'Annalena',
      last_name: 'Gerweck',
      semester: 4,
      course: 'B.Sc. Computer Science',
      email: 'annalena.gerweck@uni-konstanz.de'
    });
  }

  public getArissaPowellTeraoInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      first_name: 'Arissa',
      last_name: 'Powell Terao',
      semester: 4,
      course: 'B.Sc. Computer Science',
      email: 'arissa.powell-terao@uni-konstanz.de'
    });
  }
}