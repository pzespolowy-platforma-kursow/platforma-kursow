const networkErrorMessage = 'Błąd sieci. Sprawdź połączenie i spróbuj ponownie.'

export const loginMessageProvider = (error) => {
    switch(error.code){
        case 'ERR_NETWORK' : return networkErrorMessage
        case 'ERR_BAD_REQUEST' : {
            switch(error.response.status){
                case 401: return 'Błędne dane logowania.'
            }
        }
    }
}

export const materialsMessageProvider = (error) => {
    switch(error.code){
        case 'ERR_NETWORK' : return networkErrorMessage
        case 'ERR_BAD_REQUEST' : {
            switch(error.response.status){
                case 403 : return 'Nie można pobrać materiałów. Brak uprawnień.'
            }
        }
    }
}