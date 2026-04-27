const networkErrorMessage = 'Błąd sieci. Sprawdź połączenie i spróbuj ponownie.'
const notFoundMessage = 'Żądany zasób nie istnieje.'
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
                case 404 : return notFoundMessage
            }
        }
    }
}