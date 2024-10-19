# Instalación y Configuración del Proyecto


### Instalación de Node.js

Si aún no tienes Node.js instalado en tu dispositivo, descárgalo e instálalo desde https://nodejs.org/en/download/prebuilt-installer 
Para verificar si Node.js se ha instalado correctamente, abre una terminal y ejecuta el siguiente comando:  
node --version

### Instalación de Yarn

Para instalar Yarn globalmente en tu sistema utilizando npm (el gestor de paquetes de Node.js), ejecuta el siguiente comando en la consola: npm install --global yarn
Una vez que la instalación de Yarn termine, revisa la versión instalada con el comando:

```shell
yarn --version
``` 


### Configuración del Proyecto

Dirígete al directorio donde has clonado el proyecto. Abre una nueva terminal y, si estás utilizando PowerShell, puedes ver los archivos con el comando: ls pero si utilizas la terminal con cmd, usa el comando: dir

En el directorio del proyecto, faltará la carpeta node_modules. Para generarla y poder ejecutar el proyecto, ejecuta el siguiente comando: yarn install y verifica que se puedo generar

```shell
yarn install
```


### Ejecutar el Proyecto

Una vez que la carpeta node_modules esté generada, puedes ejecutar el proyecto con el comando: 

```shell
yarn start
```

Esto levantará el proyecto en http://localhost:3000. Si ya tienes registros en la base de datos de juzgados, podrás ver cómo se muestran en la pantalla. En caso contrario, debes agregarlos utilizando http://localhost:8888/api/core/juzgados desde Postman. Después de agregar los datos, si es que no se tenían, recarga la página y estos ya se mostrarán.

### Nota
Para que los datos se muestren correctamente, debes tener el proyecto ejecutándose en IntelliJ y verificar que el @CrossOrigin(origins = "http://localhost:3000") esté presente en el controlador de JuzgadosResource. Además, asegúrate de tener agregado el host en el que se levanta React en la configuración de Web Origins. Puedes revisar esto en la sección "Clientes" después de "trials-service" y en la parte inferior, donde dice "Access settings", encontrarás el host de React.


