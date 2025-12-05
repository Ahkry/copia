import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FacadeService } from 'src/app/services/facade.service';

@Component({
  selector: 'app-login-screen',
  templateUrl: './login-screen.component.html',
  styleUrls: ['./login-screen.component.scss']
})
export class LoginScreenComponent implements OnInit {

  public username:string = "";
  public password:string = "";
  public type: string = "password";
  public errors:any = {};
  public load:boolean = false;

  constructor(
    public router: Router,
    private facadeService: FacadeService
  ){}

  ngOnInit(): void {

  }
  public login(){
    this.errors = {};
    this.errors = this.facadeService.validarLogin(this.username, this.password);
    if(Object.keys(this.errors).length > 0){
      return false;
    }
    this.load = true;

    // Llamar al servicio de login
    this.facadeService.login(this.username, this.password).subscribe(
      (response:any) => {
        // Guardar el token y datos de usuario (la función es robusta a distintos formatos)
        this.facadeService.saveUserData(response);

        // Determinar rol con varias posibles claves
        const role = response.rol || response.role || response.user?.rol || response.user?.role || response.data?.rol || response.data?.role || this.facadeService.getUserGroup();

        // Si no obtenemos rol en la respuesta, intentamos obtener datos del usuario autenticado
        const navigateByRole = (r: string) => {
          if (r === 'administrador' || r === 'admin') {
            this.router.navigate(["/administrador"]);
          } else if (r === 'maestro' || r === 'maestro') {
            this.router.navigate(["/maestros"]);
          } else if (r === 'alumno' || r === 'alumno') {
            this.router.navigate(["/alumnos"]);
          } else {
            this.router.navigate(["/home"]);
          }
        };

        if (!role) {
          // pedir /me/ al backend para obtener info del usuario
          this.facadeService.retrieveSignedUser().subscribe(
            (userInfo: any) => {
              // actualizar cookies si es necesario y navegar
              this.facadeService.saveUserData(userInfo);
              const fetchedRole = userInfo.rol || userInfo.role || userInfo.user?.rol || userInfo.user?.role || this.facadeService.getUserGroup();
              navigateByRole(fetchedRole);
            }, (err:any) => {
              // aunque falle, tratamos de navegar con lo que tengamos
              navigateByRole(this.facadeService.getUserGroup());
            }
          );
        } else {
          navigateByRole(role);
        }
        this.load = false;
      },
      (error:any) => {
        this.load = false;
        // Mostrar mensaje de error del backend si existe, si no usar mensaje genérico
        const message = error?.error?.detail || error?.error?.message || error?.message || 'Error en el login';
        alert("Error en el login: " + message);
        this.errors.general = "Credenciales inválidas. Por favor, inténtalo de nuevo.";
      }
    );
  }
  public showPassword(){
    this.type = this.type === "password" ? "text" : "password";
  }

  public registrar(){
    this.router.navigate(["registro-usuarios"]);
  }
}
