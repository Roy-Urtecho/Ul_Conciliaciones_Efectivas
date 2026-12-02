const chatTopics = {
  ubicacion: {
    terms: /\b(donde|ubicacion|ubicados?|ubicadas?|direccion|mapa|llegar|kamar|torondon)\b/,
    answer: () => document.querySelector('#direccion-oficina').textContent,
    link: '#mapa-oficina'
  },
  horario: {
    terms: /\b(horarios?|horas?|abren|abierto|cierran|cierre|sabados?|domingos?|dias de atencion)\b/,
    answer: () => document.querySelector('#horario-oficina').textContent
  },
  honorarios: {
    terms: /\b(cuanto cuesta|cuanto cobran|cuanto vale|honorarios?|costos?|precios?|cotizacion(?:es)?|cotizar|tarifas?|gratis)\b/,
    answer: 'Los honorarios se determinan según el alcance del servicio. Comuníquese con el bufete para solicitar una cotización individual.'
  },
  cita: {
    terms: /\b(citas?|agendar|agenda|reservar|hacer una consulta|como consulto)\b/,
    answer: 'Puede solicitar una cita por teléfono o WhatsApp. Nuestro equipo coordinará la fecha y la hora de la consulta con usted.'
  },
  equipo: {
    terms: /\b(equipo|quienes son|quien atiende|roy|nazareth|bustillo|psicologa)\b/,
    answer: () => [...document.querySelectorAll('#equipo figcaption')].map(profile => {
      const role = profile.querySelector('.role').textContent;
      return profile.textContent.slice(0, -role.length).trim() + ', ' + role.toLowerCase();
    }).join('. ') + '.'
  },
  firma: {
    terms: /\b(historia|trayectoria|desde cuando|cuando abrieron|fundacion|fundaron)\b/,
    answer: () => document.querySelector('#firma .lead').textContent
  },
  notaria: {
    terms: /\b(notari\w*|poder(?:es)?|escrituras?|compraventas?|registral|declaraciones?)\b/,
    answer: 'Atendemos trámites de poderes, declaraciones, compraventas y escrituras. El equipo puede indicarle qué documentación debe presentar según el trámite.'
  },
  conciliacion: {
    terms: /\b(concilia\w*|acuerdos?|mediacion|conflictos?)\b/,
    answer: 'La firma facilita el diálogo entre las partes para evaluar alternativas y procurar un acuerdo voluntario. En una primera consulta se revisan las circunstancias del conflicto.'
  },
  familia: {
    terms: /\b(familia(?:res)?|divorcios?|matrimonios?)\b/,
    answer: 'El bufete atiende consultas sobre matrimonios civiles, divorcios, obligaciones familiares y acuerdos. El equipo evaluará su situación durante la consulta.'
  },
  extranjero: {
    terms: /\b(extranjero|fuera de honduras|otro pais)\b/,
    answer: 'Evaluamos consultas desde el extranjero sobre asuntos vinculados con Honduras. Nuestro equipo le informará de los requisitos aplicables a su trámite.'
  },
  servicios: {
    terms: /\b(servicios?|que hacen|que ofrecen|a que se dedican|especialidades|asesorias?|representacion|civil(?:es)?|laboral(?:es)?|mercantil(?:es)?|contratos?|sociedades)\b/,
    answer: 'Ofrecemos asesoría y representación jurídica en asuntos civiles, familiares, laborales y mercantiles. También brindamos servicios notariales y conciliación de conflictos.'
  },
  contacto: {
    terms: /\b(contact\w*|telefonos?|numeros?|celular|whatsapp|llamar|correo|email)\b/,
    answer: () => [...document.querySelectorAll('.line-person')].map(person => {
      return person.querySelector('strong').textContent + ', ' + person.querySelector('span').textContent;
    }).join('. ') + '. Puede llamar o escribir por WhatsApp.'
  }
};

function findChatTopics(question) {
  const normalized = question.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  return Object.keys(chatTopics).filter(topic => chatTopics[topic].terms.test(normalized)).slice(0, 3);
}

const firmChat = document.querySelector('#chat-firma');
if (firmChat && typeof firmChat.showModal === 'function') {
  const launcher = document.querySelector('#chat-abrir');
  const form = document.querySelector('#chat-formulario');
  const input = document.querySelector('#chat-pregunta');
  const log = document.querySelector('#chat-mensajes');

  function addChatMessage(text, fromVisitor, linkSelector) {
    const message = document.createElement('p');
    message.className = fromVisitor ? 'chat-question' : 'chat-reply';
    message.textContent = text;
    if (linkSelector) {
      const original = document.querySelector(linkSelector);
      const link = document.createElement('a');
      link.href = original.href;
      link.target = original.target;
      link.rel = original.rel;
      link.textContent = original.textContent;
      message.append(document.createElement('br'), link);
    }
    log.append(message);
  }

  function answerQuestion(question, topics) {
    addChatMessage(question, true);
    if (topics.length === 0) {
      addChatMessage('No tengo información suficiente para responder esa pregunta. Puede consultar sobre servicios, ubicación u horarios, o comunicarse con el bufete para recibir atención.', false);
    }
    for (const topic of topics) {
      const {answer, link} = chatTopics[topic];
      addChatMessage(typeof answer === 'function' ? answer() : answer, false, link);
    }
    log.scrollTop = log.scrollHeight;
  }

  launcher.addEventListener('click', () => firmChat.showModal());
  firmChat.querySelector('[data-chat-contact]').addEventListener('click', () => firmChat.close());
  form.addEventListener('submit', event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    answerQuestion(question, findChatTopics(question));
    form.reset();
  });
  for (const button of firmChat.querySelectorAll('[data-chat-topic]')) {
    button.addEventListener('click', () => answerQuestion(button.textContent, [button.dataset.chatTopic]));
  }
  launcher.hidden = false;
}
