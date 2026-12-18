export interface MaterialConcierto {
	/** Tipo de material: fotografías, vídeo, audio, crónica… */
	tipo: 'foto' | 'video' | 'audio' | 'cronica' | 'cartel';
	titulo: string;
	url: string;
	/** Autoría o licencia: solo se publica material autorizado. */
	credito: string;
}

export interface Concierto {
	fecha: string;
	lugar: string;
	localidad: string;
	ficticio: boolean;
	hora?: string;
	formato?: string;
	/** Material autorizado del concierto (solo tiene sentido en conciertos ya celebrados). */
	material?: MaterialConcierto[];
}
