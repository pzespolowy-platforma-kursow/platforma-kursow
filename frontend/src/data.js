export const courses= [
  {
    id: 1,
    title: 'Wprowadzenie do konteneryzacji z użyciem Dokera',
    href: '#',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam justo dolor, finibus eu dapibus non, convallis quis est. Nulla dictum, lacus ',
    date: 'Mar 16, 2020',
    datetime: '2020-03-16',
    category: { title: 'Konteneryzacja', href: '#' },
    author: {
      name: 'Bezimienny Programista',
      role: 'Fullstack Developer',
      href: '#',
      imageUrl:
        'src/assets/Profile_avatar_placeholder_large.png',
    },
    membersCount: 301,
    tags: ['#docker','#containers'],
  },
  {
    id: 2,
    title: 'Programowanie w systemie Linux',
    href: '#',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam justo dolor, finibus eu dapibus non, convallis quis est. Nulla dictum, lacus ',
    date: 'May 3, 2001',
    datetime: '2001-05-03',
    category: { title: 'Programowanie', href: '#' },
    author: {
      name: 'Master of Unix',
      role: 'Software Engineer',
      href: '#',
      imageUrl:
        'src/assets/Profile_avatar_placeholder_large.png',
    
  },
    membersCount: 131,
    tags:['#linux','#programowanie'],
  },
  {
    id: 3,
    title: 'Język Angielski B1',
    href: '#',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam justo dolor, finibus eu dapibus non, convallis quis est. Nulla dictum, lacus ',
    date: 'Feb 12, 2020',
    datetime: '2020-02-12',
    category: { title: 'Języki obce', href: '#' },
    author: {
      name: 'Jan Kowalski',
      role: 'Lektor',
      href: '#',
      imageUrl:
        'src/assets/Profile_avatar_placeholder_large.png',
    },
    membersCount: 53,
    tags:['#języki','#english'],
  },
    {
    id: 4,
    title: 'Wprowadzenie do handlu kryptowalutami',
    href: '#',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam justo dolor, finibus eu dapibus non, convallis quis est. Nulla dictum, lacus ',
    date: 'Jul 13, 2024',
    datetime: '2024-07-13',
    category: { title: 'Kryptowaluty', href: '#' },
    author: {
      name: 'Janusz Handlowiec',
      role: 'Inwestor',
      href: '#',
      imageUrl:
        'src/assets/Profile_avatar_placeholder_large.png',
    },
    membersCount: 88,
    tags:['#crypto','#blockchain'],
  },
  {
    id: 5,
    title: 'Tworzenie modeli językowych',
    href: '#',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam justo dolor, finibus eu dapibus non, convallis quis est. Nulla dictum, lacus ',
    date: 'Apr 20, 2023',
    datetime: '2023-04-20',
    category: { title: 'AI/ML', href: '#' },
    author: {
      name: 'Mr. GPT',
      role: 'Developer in Open AI',
      href: '#',
      imageUrl:
        'src/assets/Profile_avatar_placeholder_large.png',
    },
    membersCount: 255,
    tags: ['#gpt','#llm'],
  },
  {
    id: 6,
    title: 'Projektowanie mostów',
    href: '#',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam justo dolor, finibus eu dapibus non, convallis quis est. Nulla dictum, lacus ',
    date: 'Mar 20, 2015',
    datetime: '2015-03-20',
    category: { title: 'Budownictwo', href: '#' },
    author: {
      name: 'Bob Budowniczy',
      role: 'Projektant',
      href: '#',
      imageUrl:
        'src/assets/Profile_avatar_placeholder_large.png',
    },
    membersCount: 97,
    tags:['#mosty','#budownictwo'],
  },
]

export const user= {
  username:"Testowy",
  password:"test",
  courses:[
    courses[0],
    courses[1],
    courses[5],
  ]
}
export default {courses,user}