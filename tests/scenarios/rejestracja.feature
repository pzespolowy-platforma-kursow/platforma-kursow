Feature: Rejestracja
    Jako użytkownik
    Chcę móc zarejestrować się na stronie
    Aby uzyskać dostęp do funkcji dostępnych tylko dla zarejestrowanych użytkowników

    Scenario: Poprawna rejestracja
        Given użytkownik znajduje się na stronie rejestracji
        When wprowadza poprawne dane rejestracyjne
        And klika przycisk "Zarejestruj się"
        Then powinien zobaczyć komunikat "Rejestracja zakończona sukcesem"
    
    Scenario: Rejestracja z już istniejącym loginem
        Given użytkownik znajduje się na stronie rejestracji
        When wprowadza dane rejestracyjne z już istniejącym loginem
        And klika przycisk "Zarejestruj się"
        Then powinien zobaczyć komunikat o błędzie "Login już istnieje"
    
    Scenario: Rejestracja z istniejącym adresem e-mail
        Given użytkownik znajduje się na stronie rejestracji
        When wprowadza dane rejestracyjne z już istniejącym adresem e-mail
        And klika przycisk "Zarejestruj się"
        Then powinien zobaczyć komunikat o błędzie "Adres e-mail jest przypisany do innego konta"