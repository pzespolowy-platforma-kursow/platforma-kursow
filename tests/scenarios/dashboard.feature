Feature: Dashboard

    Jako użytkownik
    Chcę mieć dostęp do panelu dashboard
    Aby móc przeglądać kursy, swoje aktywne kursy i statystyki.

    Scenario: Użytkownik nie jest zalogowany
        Given użytkownik nie jest zalogowany.
        When użytkownik przechodzi do dashboardu
        Then powinien zobaczyć interfejs dashboardu z banerem informującym o konieczności logowania
        And powinien widzieć przyciski "Zaloguj się" i "Zarejestruj się"

    Scenario: Wybór zakładki w panelu bocznym
        Given użytkownik jest zalogowany do dashboardu.
        When użytkownik klika na zakładkę w panelu bocznym
        Then powinien przełączyć widok do odpowiedniej sekcji dashboardu
    
    Scenario: Wyświetlenie domyślnej zakładki
        Given użytkownik jest zalogowany do dashboardu.
        When użytkownik przechodzi do dashboardu
        Then powinien zobaczyć domyślną zakładkę "Aktywne kursy"