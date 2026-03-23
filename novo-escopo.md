mudei o escopo do projeto.
agora projeto vai der um módulo "Admin" multi-usuários.
com seu login e senha masters do sistema o Admin cria repositórios no github e vincula a usuários. os repositórios são marcados com um rótulo "fotos-on-git" no github.

Ao cadastrar um novo repositório o admin deve escrever sua descrição, definir se será público ou privado e vincular a usuários. O sistema deve então criar o repositório no github com o rótulo "fotos-on-git" e adicionar os usuários vinculados como colaboradores do repositório.

O usuário comum entra no sistema com sua conta github e vê os repositórios que o Admin vinculou a ele. Ele pode então fazer upload de fotos para esses repositórios, podendo escolher entre criar uma nova pasta no repositório ou enviar para uma pasta já existente.

O sistema deve ter uma interface web para o Admin e uma interface web para o usuário comum.

O Admin deve ter um dashboard para gerenciar os usuários e os repositórios.

O usuário comum deve ter um dashboard para fazer upload de fotos para os repositórios que o Admin vinculou a ele, seguindo as regras de negócio do projeto original em requisitos.md. Neste dashboard o usuário verá o nome do repositório, sua descrição, se é público ou privado e os usuários vinculados a ele. Ele poderá então fazer upload de fotos para esse repositório, podendo escolher entre criar uma nova pasta no repositório ou enviar para uma pasta já existente.  

Em ambas as interfaces deve ter uma área de visualização das fotos como um álbum de fotos, onde o usuário pode navegar pelas fotos e pastas. Podendo baixar as fotos ou pastas, assim como um link para compartilhar o álbum de fotos com outras pessoas. O sistema deve informar ao usuário que o link só será visto por usuários colaboradores do repositório privado, ou então o repositório deve ser público para que todos vejam.