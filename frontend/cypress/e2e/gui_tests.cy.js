const API_BASE = 'http://localhost:3000'

const stubCourses = [
  {
    id: 1,
    name: 'Kurs Cypress',
    created_at: '2026-01-01',
    access: 'public',
    tags: ['test'],
    description: 'Kurs do testów Cypress',
    author: 'Admin',
    category: { href: '/' },
    href: '/',
  },
]

const stubActiveCourses = [
  { id: 10, name: 'Aktywny kurs', percentage: 30 },
]

const stubAuthoredCourses = [
  {
    id: 20,
    name: 'Mój kurs',
    created_at: '2026-01-10',
    access: 'public',
    membersCount: 0,
  },
]

const stubLoginSuccess = () => {
  cy.intercept('POST', `${API_BASE}/auth/login`, (req) => {
    req.reply({
      statusCode: 200,
      body: {
        accessToken: 'fake-jwt',
        user: { name: 'Alice' },
      },
    })
  }).as('login')
}

const stubLoginFailure = () => {
  cy.intercept('POST', `${API_BASE}/auth/login`, {
    statusCode: 401,
    body: { message: 'Unauthorized' },
  }).as('login')
}

const stubCommonApi = () => {
  cy.intercept('GET', `${API_BASE}/courses`, {
    statusCode: 200,
    body: stubCourses,
  }).as('getCourses')

  cy.intercept('GET', `${API_BASE}/courses/my`, {
    statusCode: 200,
    body: stubActiveCourses,
  }).as('getActiveCourses')

  cy.intercept('GET', `${API_BASE}/courses/authored`, {
    statusCode: 200,
    body: stubAuthoredCourses,
  }).as('getAuthoredCourses')
}

const loginViaUi = () => {
  cy.session('alice', () => {
    stubCommonApi()
    stubLoginSuccess()

    cy.visit('/login')
    cy.get('#email').type('alice@example.com')
    cy.get('#password').type('password1')
    cy.contains('button', 'Zaloguj').click()
    cy.wait('@login')
    cy.location('pathname').should('include', '/dashboard')
  })
}

describe('GUI (Cypress) - dopasowane do frontendu', () => {
  beforeEach(() => {
    cy.clearLocalStorage()
    stubCommonApi()
  })

  it('Wejście na stronę logowania', () => {
    cy.visit('/login')
    cy.contains('Zaloguj się do OpenKnow').should('be.visible')
    cy.contains('button', 'Zaloguj').should('be.visible')
  })

  it('Poprawne logowanie użytkownika (redirect do dashboard)', () => {
    stubLoginSuccess()
    cy.visit('/login')
    cy.get('#email').type('alice@example.com')
    cy.get('#password').type('password1')
    cy.contains('button', 'Zaloguj').click()
    cy.wait('@login')
    cy.location('pathname').should('include', '/dashboard')
    cy.contains('Aktywne kursy').should('be.visible')
  })

  it('Błędne hasło pokazuje komunikat błędu', () => {
    stubLoginFailure()
    cy.visit('/login')
    cy.get('#email').type('alice@example.com')
    cy.get('#password').type('zlehaslo')
    cy.contains('button', 'Zaloguj').click()
    cy.wait('@login')
    cy.contains('status code 401').should('be.visible')
  })

  it('Wyświetlenie listy kursów na stronie głównej', () => {
    cy.visit('/')
    cy.wait('@getCourses')
    cy.contains('Nasze kursy').should('be.visible')
    cy.get('article').should('have.length.at.least', 1)
    cy.contains('Kurs Cypress').should('be.visible')
  })

  it('Filtrowanie kursów po nazwie', () => {
    cy.visit('/')
    cy.wait('@getCourses')
    cy.get('input[placeholder="Szukaj kursów"]').type('Kurs')
    cy.contains('Kurs Cypress').should('be.visible')
  })

  it('Otwarcie formularza tworzenia kursu z dashboardu', () => {
    loginViaUi()
    cy.visit('/dashboard/mycourses')
    cy.wait('@getAuthoredCourses')
    cy.contains('a', 'Utwórz kurs').click()
    cy.location('pathname').should('include', '/dashboard/mycourses/new')
    cy.contains('Nowy kurs').should('be.visible')
  })

  it('Walidacja pustego formularza (required)', () => {
    loginViaUi()
    cy.visit('/dashboard/mycourses/new')
    cy.contains('button', 'Dalej').click()
    cy.get('input:invalid').should('have.length.at.least', 1)
    cy.location('pathname').should('include', '/dashboard/mycourses/new')
  })

  it('Utworzenie nowego kursu (wysyła requesty POST)', () => {
    loginViaUi()

    cy.intercept('POST', `${API_BASE}/courses`, (req) => {
      expect(req.headers).to.have.property('authorization')
      expect(req.body).to.have.property('name', 'Kurs Cypress')
      req.reply({ statusCode: 201, body: { id: 999, ...req.body } })
    }).as('createCourse')

    cy.intercept('POST', `${API_BASE}/courses/999/content`, (req) => {
      expect(req.headers).to.have.property('authorization')
      expect(req.body).to.have.property('name', 'Kurs Cypress')
      req.reply({ statusCode: 201, body: { id: 555 } })
    }).as('createCourseContent')

    cy.visit('/dashboard/mycourses/new')
    cy.contains('Nazwa kursu').next().find('input').type('Kurs Cypress')

    cy.get('input[type="number"]').eq(0).clear().type('1')
    cy.get('input[type="number"]').eq(1).clear().type('1')

    cy.contains('button', 'Dalej').click()

    cy.location('pathname').should('match', /\/dashboard\/mycourses\/new\/1$/)
    cy.contains('Tytuł rozdziału').next().find('input').type('Wstęp')
    cy.get('textarea').type('Treść materiału')

    cy.contains('a', 'Zapisz').click()
    cy.wait('@createCourse')
    cy.wait('@createCourseContent')
  })

  it('Nawigacja w dashboard działa (Moje kursy)', () => {
    loginViaUi()
    cy.visit('/dashboard')
    cy.contains('Moje kursy').click()
    cy.location('pathname').should('include', '/dashboard/mycourses')
    cy.contains('Moje kursy').should('be.visible')
  })
})
