// Vocabulary. One word per line: article|word|plural or verb forms|Nepali|example
// Progress is stored by topic id + line number, so only ADD lines at the end of a topic.
const RAW = [
["wohnen", "Wohnen", "घर र बसोबास", `
die|Wohnung|die Wohnungen|अपार्टमेन्ट, फ्ल्याट|Wir suchen eine Wohnung mit drei Zimmern.
die|Miete|die Mieten|घरभाडा|Die Miete ist im Januar gestiegen.
der|Vermieter|die Vermieter|घरधनी|Der Vermieter hat die Heizung reparieren lassen.
der|Nachbar|die Nachbarn|छिमेकी|Mein Nachbar hilft mir oft.
die|Heizung|die Heizungen|हिटर, तताउने प्रणाली|Die Heizung funktioniert seit gestern nicht.
der|Vertrag|die Verträge|सम्झौतापत्र|Bitte unterschreiben Sie den Vertrag.
der|Umzug|die Umzüge|घर सर्ने काम|Am Samstag helfe ich beim Umzug.
der|Aufzug|die Aufzüge|लिफ्ट|Der Aufzug ist leider kaputt.
die|Hausordnung|die Hausordnungen|घरका नियमहरू|Die Hausordnung hängt im Treppenhaus.
der|Müll|(कुनै बहुवचन छैन)|फोहोर|Bitte trennen Sie den Müll.
|umziehen|zieht um, ist umgezogen|घर सर्नु|Wir ziehen nächsten Monat um.
|reparieren|repariert, hat repariert|मर्मत गर्नु|Können Sie die Lampe reparieren?
|kündigen|kündigt, hat gekündigt|(सम्झौता/काम) अन्त्य गर्नु|Ich möchte meine Wohnung kündigen.
|ruhig||शान्त|Die Wohnung liegt in einer ruhigen Straße.
die|Küche|die Küchen|भान्सा|Die Küche ist klein, aber modern.
das|Schlafzimmer|die Schlafzimmer|सुत्ने कोठा|Das Schlafzimmer liegt nach hinten.
das|Möbelstück|die Möbelstücke|फर्निचरको एक सामान|Das Sofa ist mein liebstes Möbelstück.
die|Kaution|die Kautionen|धरौटी|Die Kaution beträgt zwei Monatsmieten.
die|Lage|die Lagen|घर रहेको ठाउँ, अवस्थिति|Die Wohnung hat eine zentrale Lage.
der|Schlüssel|die Schlüssel|साँचो|Ich habe meinen Schlüssel vergessen.
|mieten|mietet, hat gemietet|भाडामा लिनु|Wir möchten ein Haus mieten.
|einrichten|richtet ein, hat eingerichtet|(कोठा) सजाउनु, सामान मिलाउनु|Sie hat ihr Zimmer schön eingerichtet.
|möbliert||फर्निचरसहितको|Ich suche ein möbliertes Zimmer.
|hell||उज्यालो|Das Wohnzimmer ist groß und hell.`],
["arbeit", "Arbeit", "काम र जागिर", `
die|Stelle|die Stellen|जागिर, पद|Ich habe eine neue Stelle gefunden.
die|Bewerbung|die Bewerbungen|जागिरको आवेदन|Gestern habe ich meine Bewerbung abgeschickt.
die|Erfahrung|die Erfahrungen|अनुभव|Sie hat viel Erfahrung im Verkauf.
der|Kollege|die Kollegen|सहकर्मी (पुरुष)|Mein Kollege ist heute krank.
der|Chef|die Chefs|हाकिम|Ich muss mit meinem Chef sprechen.
das|Gehalt|die Gehälter|तलब|Das Gehalt kommt am Ende des Monats.
der|Lebenslauf|die Lebensläufe|बायोडाटा (CV)|Bitte schicken Sie uns Ihren Lebenslauf.
die|Schicht|die Schichten|काम गर्ने पाली (shift)|Diese Woche arbeite ich in der Spätschicht.
der|Urlaub|die Urlaube|बिदा, छुट्टी|Im August habe ich zwei Wochen Urlaub.
die|Ausbildung|die Ausbildungen|व्यावसायिक तालिम|Er macht eine Ausbildung zum Koch.
|sich bewerben (um)|bewirbt sich, hat sich beworben|आवेदन दिनु|Ich bewerbe mich um diese Stelle.
|verdienen|verdient, hat verdient|कमाउनु|In diesem Beruf verdient man gut.
|sich verspäten|verspätet sich, hat sich verspätet|ढिलो हुनु|Entschuldigung, ich habe mich verspätet.
|berufstätig||काम गर्ने, जागिरे|Beide Eltern sind berufstätig.
der|Beruf|die Berufe|पेसा|Was sind Sie von Beruf?
der|Betrieb|die Betriebe|कम्पनी, प्रतिष्ठान|Der Betrieb hat fünfzig Mitarbeiter.
der|Mitarbeiter|die Mitarbeiter|कर्मचारी|Unsere Mitarbeiter sind freundlich.
das|Vorstellungsgespräch|die Vorstellungsgespräche|अन्तर्वार्ता|Morgen habe ich ein Vorstellungsgespräch.
die|Überstunde|die Überstunden|थप समयको काम (overtime)|Diese Woche musste ich Überstunden machen.
die|Teilzeit|(कुनै बहुवचन छैन)|आंशिक समयको काम|Ich arbeite in Teilzeit.
|arbeitslos||बेरोजगार|Er war drei Monate arbeitslos.
|selbstständig||आफ्नै काम गर्ने; आफैँ गर्न सक्ने|Meine Schwester ist selbstständig.
|einstellen|stellt ein, hat eingestellt|काममा राख्नु|Die Firma stellt neue Leute ein.
|erledigen|erledigt, hat erledigt|(काम) सिध्याउनु|Ich muss heute noch viel erledigen.`],
["gesundheit", "Gesundheit", "स्वास्थ्य", `
der|Termin|die Termine|भेट्ने समय (appointment)|Ich hätte gern einen Termin am Montag.
die|Praxis|die Praxen|डाक्टरको क्लिनिक|Die Praxis ist am Mittwoch geschlossen.
der|Schmerz|die Schmerzen|दुखाइ|Ich habe starke Schmerzen im Rücken.
das|Rezept|die Rezepte|औषधिको पुर्जा; खाना बनाउने तरिका|Die Ärztin hat mir ein Rezept gegeben.
die|Krankenkasse|die Krankenkassen|स्वास्थ्य बीमा कम्पनी|Die Krankenkasse bezahlt die Untersuchung.
die|Erkältung|die Erkältungen|रुघाखोकी|Wegen einer Erkältung bleibe ich zu Hause.
das|Medikament|die Medikamente|औषधि|Nehmen Sie das Medikament dreimal am Tag.
die|Krankmeldung|die Krankmeldungen|बिरामी बिदाको प्रमाण|Ich brauche eine Krankmeldung für die Arbeit.
das|Krankenhaus|die Krankenhäuser|अस्पताल|Sie liegt seit drei Tagen im Krankenhaus.
der|Unfall|die Unfälle|दुर्घटना|Er hatte einen Unfall mit dem Fahrrad.
|untersuchen|untersucht, hat untersucht|जाँच गर्नु|Der Arzt untersucht das Kind.
|sich erholen|erholt sich, hat sich erholt|आराम गरेर तङ्ग्रिनु|Am Wochenende habe ich mich gut erholt.
|sich fühlen|fühlt sich, hat sich gefühlt|महसुस गर्नु|Heute fühle ich mich viel besser.
|gesund||स्वस्थ|Obst und Gemüse sind gesund.
das|Fieber|(कुनै बहुवचन छैन)|ज्वरो|Das Kind hat hohes Fieber.
der|Husten|(कुनै बहुवचन छैन)|खोकी|Gegen den Husten trinke ich Tee.
die|Apotheke|die Apotheken|औषधि पसल|Die Apotheke ist gegenüber.
die|Untersuchung|die Untersuchungen|जाँच|Die Untersuchung dauert zehn Minuten.
die|Bewegung|die Bewegungen|शारीरिक चाल, व्यायाम|Bewegung an der frischen Luft tut gut.
der|Rücken|die Rücken|ढाड|Mein Rücken tut weh.
|wehtun|tut weh, hat wehgetan|दुख्नु|Mir tut der Kopf weh.
|sich verletzen|verletzt sich, hat sich verletzt|चोट लाग्नु|Er hat sich beim Sport verletzt.
|müde||थकित|Nach der Arbeit bin ich oft müde.
|schwanger||गर्भवती|Meine Kollegin ist schwanger.`],
["amt", "Amt und Termine", "सरकारी कार्यालय र कागजात", `
die|Behörde|die Behörden|सरकारी निकाय|Die Behörde hat nur vormittags geöffnet.
das|Formular|die Formulare|फारम|Füllen Sie bitte dieses Formular aus.
der|Antrag|die Anträge|निवेदन|Ich habe den Antrag gestern abgegeben.
der|Ausweis|die Ausweise|परिचयपत्र|Haben Sie Ihren Ausweis dabei?
die|Unterschrift|die Unterschriften|हस्ताक्षर|Hier fehlt noch Ihre Unterschrift.
die|Unterlagen|(सधैँ बहुवचन)|कागजातहरू|Bringen Sie alle Unterlagen mit.
die|Aufenthaltserlaubnis|die Aufenthaltserlaubnisse|बसोबास अनुमति|Meine Aufenthaltserlaubnis ist noch ein Jahr gültig.
die|Gebühr|die Gebühren|शुल्क|Die Gebühr beträgt zwanzig Euro.
die|Anmeldung|die Anmeldungen|दर्ता|Die Anmeldung ist nur online möglich.
die|Auskunft|die Auskünfte|जानकारी|Am Schalter bekommen Sie Auskunft.
|beantragen|beantragt, hat beantragt|निवेदन दिनु|Ich möchte Kindergeld beantragen.
|ausfüllen|füllt aus, hat ausgefüllt|(फारम) भर्नु|Haben Sie das Formular schon ausgefüllt?
|verschieben|verschiebt, hat verschoben|(समय) पछि सार्नु|Können wir den Termin verschieben?
|gültig||मान्य (valid)|Der Pass ist bis 2030 gültig.
die|Öffnungszeit|die Öffnungszeiten|खुल्ने समय|Die Öffnungszeiten stehen an der Tür.
der|Schalter|die Schalter|सेवा काउन्टर; स्विच|Bitte gehen Sie zu Schalter drei.
die|Bescheinigung|die Bescheinigungen|प्रमाणपत्र|Ich brauche eine Bescheinigung vom Arbeitgeber.
der|Pass|die Pässe|राहदानी|Mein Pass ist noch zwei Jahre gültig.
die|Frist|die Fristen|म्याद|Die Frist endet am Freitag.
die|Staatsangehörigkeit|die Staatsangehörigkeiten|राष्ट्रियता|Welche Staatsangehörigkeit haben Sie?
|unterschreiben|unterschreibt, hat unterschrieben|हस्ताक्षर गर्नु|Unterschreiben Sie bitte hier unten.
|abgeben|gibt ab, hat abgegeben|बुझाउनु|Sie können das Formular hier abgeben.
|vereinbaren|vereinbart, hat vereinbart|(समय) तय गर्नु|Ich möchte einen Termin vereinbaren.
|notwendig||आवश्यक|Eine Anmeldung ist notwendig.`],
["einkaufen", "Einkaufen", "किनमेल र सेवा", `
die|Rechnung|die Rechnungen|बिल|Ich habe die Rechnung schon bezahlt.
der|Preis|die Preise|मूल्य; पुरस्कार|Die Preise sind höher als früher.
das|Angebot|die Angebote|सस्तो/विशेष प्रस्ताव|Diese Woche ist Käse im Angebot.
die|Quittung|die Quittungen|रसिद|Ohne Quittung kann man nichts umtauschen.
die|Bestellung|die Bestellungen|अर्डर|Meine Bestellung ist noch nicht angekommen.
die|Lieferung|die Lieferungen|डेलिभरी|Die Lieferung dauert drei Tage.
der|Kunde|die Kunden|ग्राहक|Der Kunde ist mit dem Service zufrieden.
das|Gerät|die Geräte|उपकरण, मेसिन|Das Gerät ist nach einer Woche kaputtgegangen.
die|Garantie|die Garantien|ग्यारेन्टी|Auf das Handy gibt es zwei Jahre Garantie.
|umtauschen|tauscht um, hat umgetauscht|साट्नु|Ich möchte diese Jacke umtauschen.
|sich beschweren (über)|beschwert sich, hat sich beschwert|गुनासो गर्नु|Er beschwert sich über das Essen.
|ausgeben|gibt aus, hat ausgegeben|(पैसा) खर्च गर्नु|Ich gebe zu viel Geld für Kleidung aus.
|sparen|spart, hat gespart|बचत गर्नु|Wir sparen für ein neues Auto.
|günstig||सस्तो|Auf dem Markt ist das Gemüse günstig.
die|Kasse|die Kassen|पैसा तिर्ने काउन्टर|Bitte bezahlen Sie an der Kasse.
die|Größe|die Größen|साइज, आकार|Haben Sie die Hose in Größe 38?
die|Kleidung|(कुनै बहुवचन छैन)|लुगा|Ich kaufe Kleidung lieber im Geschäft.
der|Verkäufer|die Verkäufer|बिक्रेता|Der Verkäufer hat mich gut beraten.
das|Bargeld|(कुनै बहुवचन छैन)|नगद|Ich habe leider kein Bargeld dabei.
die|Auswahl|die Auswahlen|छनोट, विकल्प|Der Markt hat eine große Auswahl an Obst.
|anprobieren|probiert an, hat anprobiert|लगाएर हेर्नु|Kann ich das Kleid anprobieren?
|liefern|liefert, hat geliefert|डेलिभर गर्नु|Wir liefern das Sofa am Dienstag.
|zurückgeben|gibt zurück, hat zurückgegeben|फिर्ता गर्नु|Ich möchte die Schuhe zurückgeben.
|kaputt||बिग्रिएको|Der neue Toaster ist schon kaputt.`],
["familie", "Familie und Freunde", "परिवार र साथीभाइ", `
die|Einladung|die Einladungen|निमन्त्रणा|Vielen Dank für deine Einladung!
die|Hochzeit|die Hochzeiten|विवाह|Die Hochzeit war wunderschön.
das|Geschenk|die Geschenke|उपहार|Das Geschenk hat mir sehr gefallen.
die|Feier|die Feiern|उत्सव, पार्टी|Leider konnte ich nicht zur Feier kommen.
die|Beziehung|die Beziehungen|सम्बन्ध|Sie hat eine gute Beziehung zu ihrer Schwester.
die|Erziehung|(कुनै बहुवचन छैन)|बच्चा हुर्काउने तरिका|Die Erziehung der Kinder ist nicht immer leicht.
der|Verwandte|die Verwandten|नातेदार|Meine Verwandten leben in Nepal.
die|Freundschaft|die Freundschaften|मित्रता|Unsere Freundschaft ist mir wichtig.
|sich kümmern (um)|kümmert sich, hat sich gekümmert|हेरचाह गर्नु|Ich kümmere mich um meine Kinder.
|sich verstehen (mit)|versteht sich, hat sich verstanden|मिल्नु, कुरा मिल्नु|Ich verstehe mich gut mit meinen Nachbarn.
|kennenlernen|lernt kennen, hat kennengelernt|चिनजान गर्नु|Wir haben uns im Kurs kennengelernt.
|absagen|sagt ab, hat abgesagt|(कार्यक्रम) रद्द गर्नु|Leider muss ich unser Treffen absagen.
|gratulieren|gratuliert, hat gratuliert|बधाई दिनु|Ich gratuliere dir zum Geburtstag!
|gemeinsam||सँगै, मिलेर|Wir kochen am Sonntag gemeinsam.
die|Eltern|(सधैँ बहुवचन)|आमाबुबा|Meine Eltern leben in Nepal.
die|Geschwister|(सधैँ बहुवचन)|दाजुभाइ दिदीबहिनी|Ich habe drei Geschwister.
der|Ehemann|die Ehemänner|श्रीमान्|Ihr Ehemann arbeitet als Koch.
die|Kindheit|die Kindheiten|बाल्यकाल|In meiner Kindheit haben wir viel draußen gespielt.
der|Streit|die Streite|झगडा|Gestern gab es einen Streit.
das|Vertrauen|(कुनै बहुवचन छैन)|विश्वास|Vertrauen ist in einer Freundschaft wichtig.
|sich freuen (über/auf)|freut sich, hat sich gefreut|खुसी हुनु (über: पाएकोमा, auf: आउँदै गरेकोमा)|Ich freue mich auf deinen Besuch.
|einladen|lädt ein, hat eingeladen|निम्त्याउनु|Wir laden euch zum Essen ein.
|heiraten|heiratet, hat geheiratet|विवाह गर्नु|Sie heiraten im Mai.
|allein||एक्लै|Mein Onkel wohnt allein.`],
["freizeit", "Freizeit", "फुर्सदको समय", `
die|Veranstaltung|die Veranstaltungen|कार्यक्रम|Die Veranstaltung beginnt um 19 Uhr.
der|Verein|die Vereine|संघ, क्लब|Mein Sohn spielt im Verein Fußball.
der|Ausflug|die Ausflüge|छोटो घुमघाम|Am Sonntag machen wir einen Ausflug.
die|Ausstellung|die Ausstellungen|प्रदर्शनी|Die Ausstellung ist bis Mai geöffnet.
der|Eintritt|(कुनै बहुवचन छैन)|प्रवेश (शुल्क)|Der Eintritt ist für Kinder frei.
das|Hobby|die Hobbys|सौख|Mein Hobby ist Kochen.
die|Mitgliedschaft|die Mitgliedschaften|सदस्यता|Die Mitgliedschaft kostet zehn Euro im Monat.
der|Teilnehmer|die Teilnehmer|सहभागी|Alle Teilnehmer bekommen ein Zertifikat.
|teilnehmen (an)|nimmt teil, hat teilgenommen|भाग लिनु|Ich nehme an einem Deutschkurs teil.
|sich treffen (mit)|trifft sich, hat sich getroffen|भेट्नु|Wir treffen uns um acht vor dem Kino.
|stattfinden|findet statt, hat stattgefunden|(कार्यक्रम) हुनु|Das Fest findet im Park statt.
|sich interessieren (für)|interessiert sich, hat sich interessiert|चासो राख्नु|Ich interessiere mich für Musik.
|genießen|genießt, hat genossen|आनन्द लिनु|Wir haben das schöne Wetter genossen.
|langweilig||झ्याउलाग्दो|Der Film war leider langweilig.
die|Mannschaft|die Mannschaften|खेलाडी टोली|Unsere Mannschaft hat gewonnen.
das|Schwimmbad|die Schwimmbäder|पौडी पोखरी|Das Schwimmbad öffnet um neun Uhr.
das|Konzert|die Konzerte|साङ्गीतिक कार्यक्रम|Das Konzert war ausverkauft.
die|Wanderung|die Wanderungen|पदयात्रा|Die Wanderung dauert vier Stunden.
die|Pause|die Pausen|विश्राम|In der Pause trinken wir Kaffee.
das|Mitglied|die Mitglieder|सदस्य|Der Verein hat achtzig Mitglieder.
|sich ausruhen|ruht sich aus, hat sich ausgeruht|थकाइ मार्नु|Am Sonntag ruhe ich mich aus.
|Spaß machen|macht Spaß, hat Spaß gemacht|रमाइलो हुनु|Tanzen macht mir Spaß.
|gewinnen|gewinnt, hat gewonnen|जित्नु|Wer hat das Spiel gewonnen?
|spannend||रोमाञ्चक, रोचक|Der Film war sehr spannend.`],
["lernen", "Lernen", "सिकाइ र विद्यालय", `
die|Prüfung|die Prüfungen|परीक्षा|Im März mache ich die Prüfung.
der|Unterricht|(कुनै बहुवचन छैन)|कक्षा, पढाइ|Der Unterricht beginnt um neun Uhr.
die|Sprache|die Sprachen|भाषा|Nepali ist meine Muttersprache.
das|Zeugnis|die Zeugnisse|प्रमाणपत्र, मार्कसिट|Er hat ein gutes Zeugnis bekommen.
die|Note|die Noten|अङ्क, ग्रेड|Mit der Note bin ich zufrieden.
die|Voraussetzung|die Voraussetzungen|पूर्वशर्त|Gute Deutschkenntnisse sind Voraussetzung.
die|Kenntnisse|(प्रायः बहुवचन)|ज्ञान, सीप|Meine Deutschkenntnisse werden besser.
der|Fehler|die Fehler|गल्ती|Aus Fehlern lernt man.
|bestehen|besteht, hat bestanden|(परीक्षा) उत्तीर्ण हुनु|Ich möchte die Prüfung bestehen.
|üben|übt, hat geübt|अभ्यास गर्नु|Ich übe jeden Tag eine Stunde.
|wiederholen|wiederholt, hat wiederholt|दोहोर्‍याउनु|Können Sie das bitte wiederholen?
|sich vorbereiten (auf)|bereitet sich vor, hat sich vorbereitet|तयारी गर्नु|Ich bereite mich auf die Prüfung vor.
|erklären|erklärt, hat erklärt|बुझाउनु, व्याख्या गर्नु|Die Lehrerin erklärt die Grammatik.
|schwierig||गाह्रो|Die Aufgabe war ziemlich schwierig.
der|Kurs|die Kurse|कोर्स, कक्षा|Der Kurs beginnt im September.
die|Aufgabe|die Aufgaben|काम, अभ्यास प्रश्न|Diese Aufgabe ist leicht.
die|Antwort|die Antworten|उत्तर|Kreuzen Sie die richtige Antwort an.
das|Ergebnis|die Ergebnisse|नतिजा|Das Ergebnis kommt in zwei Wochen.
der|Abschluss|die Abschlüsse|पढाइ पूरा गरेको योग्यता|Welchen Abschluss haben Sie?
die|Aussprache|die Aussprachen|उच्चारण|Deine Aussprache ist sehr gut.
|verstehen|versteht, hat verstanden|बुझ्नु|Ich habe die Frage nicht verstanden.
|sich konzentrieren (auf)|konzentriert sich, hat sich konzentriert|ध्यान केन्द्रित गर्नु|Bei Lärm kann ich mich nicht konzentrieren.
|vergessen|vergisst, hat vergessen|बिर्सनु|Ich vergesse oft neue Wörter.
|fließend||धाराप्रवाह|Sie spricht fließend Englisch.`],
["reisen", "Verkehr und Reisen", "यातायात र यात्रा", `
die|Verspätung|die Verspätungen|ढिलाइ|Der Zug hat zwanzig Minuten Verspätung.
der|Bahnsteig|die Bahnsteige|रेल प्लेटफर्म|Bitte warten Sie auf dem Bahnsteig.
die|Fahrkarte|die Fahrkarten|टिकट|Die Fahrkarte gilt den ganzen Tag.
die|Verbindung|die Verbindungen|जोडिने रुट; सम्पर्क|Gibt es eine direkte Verbindung nach Köln?
der|Stau|die Staus|ट्राफिक जाम|Auf der Autobahn war ein langer Stau.
das|Gepäck|(कुनै बहुवचन छैन)|यात्राको सामान|Wo kann ich mein Gepäck abgeben?
die|Unterkunft|die Unterkünfte|बस्ने ठाउँ|Wir haben eine günstige Unterkunft gefunden.
die|Reise|die Reisen|यात्रा|Die Reise nach Nepal dauert lange.
|umsteigen|steigt um, ist umgestiegen|(रेल/बस) फेर्नु|In Frankfurt müssen Sie umsteigen.
|verpassen|verpasst, hat verpasst|छुटाउनु|Ich habe den Bus verpasst.
|abfahren|fährt ab, ist abgefahren|छुट्नु, प्रस्थान गर्नु|Der Zug fährt um 8.15 Uhr ab.
|ankommen|kommt an, ist angekommen|आइपुग्नु|Wann kommst du in Berlin an?
|ausfallen|fällt aus, ist ausgefallen|रद्द हुनु, नचल्नु|Der Zug fällt heute leider aus.
|pünktlich||ठीक समयमा|Bitte seien Sie pünktlich.
der|Flug|die Flüge|उडान|Der Flug dauert acht Stunden.
der|Flughafen|die Flughäfen|विमानस्थल|Wir treffen uns am Flughafen.
die|Haltestelle|die Haltestellen|बस/ट्राम बिसौनी|Die Haltestelle ist um die Ecke.
der|Führerschein|die Führerscheine|सवारी चालक अनुमतिपत्र|Er hat seit Mai einen Führerschein.
die|Ankunft|die Ankünfte|आगमन|Die Ankunft ist um 18 Uhr.
die|Abfahrt|die Abfahrten|प्रस्थान|Bis zur Abfahrt haben wir noch Zeit.
die|Ermäßigung|die Ermäßigungen|छुट (विद्यार्थी, बालबालिका आदिलाई)|Gibt es eine Ermäßigung für Kinder?
|übernachten|übernachtet, hat übernachtet|रात बिताउनु|Wir übernachten in einem Hotel.
|buchen|bucht, hat gebucht|बुक गर्नु|Ich habe die Reise online gebucht.
|unterwegs||बाटोमा|Ich bin noch unterwegs.`],
["medien", "Medien und Technik", "मिडिया र प्रविधि", `
die|Nachricht|die Nachrichten|सन्देश; समाचार|Ich habe dir eine Nachricht geschickt.
die|Werbung|die Werbungen|विज्ञापन|Im Fernsehen gibt es zu viel Werbung.
der|Bildschirm|die Bildschirme|स्क्रिन|Ich sitze den ganzen Tag vor dem Bildschirm.
die|Zeitung|die Zeitungen|पत्रिका|Mein Vater liest jeden Morgen Zeitung.
die|Sendung|die Sendungen|(TV/रेडियो) कार्यक्रम|Die Sendung kommt jeden Freitag.
das|Netz|die Netze|इन्टरनेट, नेटवर्क|Hier habe ich kein Netz.
das|Passwort|die Passwörter|पासवर्ड|Ich habe mein Passwort vergessen.
die|Anzeige|die Anzeigen|(पत्रिकाको) विज्ञापन, सूचना|Ich habe Ihre Anzeige gelesen.
|herunterladen|lädt herunter, hat heruntergeladen|डाउनलोड गर्नु|Die App kann man kostenlos herunterladen.
|benutzen|benutzt, hat benutzt|प्रयोग गर्नु|Darf ich deinen Computer benutzen?
|anrufen|ruft an, hat angerufen|फोन गर्नु|Ich rufe dich morgen an.
|funktionieren|funktioniert, hat funktioniert|काम गर्नु, चल्नु|Mein Handy funktioniert nicht mehr.
|sich informieren (über)|informiert sich, hat sich informiert|जानकारी लिनु|Ich informiere mich im Internet über Kurse.
|kostenlos||निःशुल्क|Das WLAN ist hier kostenlos.
das|Handy|die Handys|मोबाइल|Mein Handy ist leer.
die|Datei|die Dateien|फाइल|Ich kann die Datei nicht öffnen.
der|Drucker|die Drucker|प्रिन्टर|Der Drucker hat kein Papier.
das|Gespräch|die Gespräche|कुराकानी|Das Gespräch dauerte eine Stunde.
der|Zuschauer|die Zuschauer|दर्शक|Viele Zuschauer haben angerufen.
der|Zugang|die Zugänge|पहुँच|Hier gibt es keinen Zugang zum Internet.
|ausschalten|schaltet aus, hat ausgeschaltet|बन्द गर्नु (उपकरण)|Schalten Sie bitte Ihr Handy aus.
|speichern|speichert, hat gespeichert|सेभ गर्नु|Hast du das Foto gespeichert?
|berichten|berichtet, hat berichtet|विवरण दिनु|Die Zeitung berichtet über das Fest.
|aktuell||ताजा, वर्तमान|Das ist ein aktuelles Thema.`],
["umwelt", "Umwelt und Essen", "वातावरण र खानपान", `
die|Umwelt|(कुनै बहुवचन छैन)|वातावरण|Wir müssen die Umwelt schützen.
die|Verpackung|die Verpackungen|प्याकेजिङ|Viele Produkte haben zu viel Verpackung.
das|Lebensmittel|die Lebensmittel|खाद्य सामग्री|Man sollte keine Lebensmittel wegwerfen.
die|Ernährung|(कुनै बहुवचन छैन)|खानपान, पोषण|Eine gesunde Ernährung ist wichtig.
der|Strom|(कुनै बहुवचन छैन)|बिजुली|Strom wird immer teurer.
das|Klima|(प्रायः एकवचन)|जलवायु|Das Klima verändert sich.
das|Fahrrad|die Fahrräder|साइकल|Ich fahre mit dem Fahrrad zur Arbeit.
das|Gemüse|(प्रायः एकवचन)|तरकारी|Wir kaufen frisches Gemüse auf dem Markt.
|schützen|schützt, hat geschützt|जोगाउनु|Der Wald schützt das Dorf.
|wegwerfen|wirft weg, hat weggeworfen|फाल्नु|Wirf das Brot bitte nicht weg!
|verzichten (auf)|verzichtet, hat verzichtet|त्याग्नु, नलिई बस्नु|Ich verzichte auf Fleisch.
|verbrauchen|verbraucht, hat verbraucht|खपत गर्नु|Das alte Auto verbraucht viel Benzin.
|vermeiden|vermeidet, hat vermieden|बच्नु, हुन नदिनु|So kann man Müll vermeiden.
|frisch||ताजा|Das Brot ist ganz frisch.
das|Wetter|(कुनै बहुवचन छैन)|मौसम|Das Wetter bleibt schön.
die|Energie|die Energien|ऊर्जा|Neue Geräte brauchen weniger Energie.
die|Luft|(प्रायः एकवचन)|हावा|Auf dem Land ist die Luft sauber.
die|Tüte|die Tüten|झोला (प्लास्टिक/कागज)|Ich brauche keine Tüte, danke.
das|Fleisch|(कुनै बहुवचन छैन)|मासु|Ich esse selten Fleisch.
die|Mahlzeit|die Mahlzeiten|खाना (एक छाक)|Eine warme Mahlzeit am Tag ist mir wichtig.
|trennen|trennt, hat getrennt|छुट्याउनु|In Deutschland trennt man den Müll.
|kochen|kocht, hat gekocht|खाना पकाउनु|Am Sonntag kochen wir zusammen.
|umweltfreundlich||वातावरणमैत्री|Radfahren ist umweltfreundlich.
|satt||अघाएको|Danke, ich bin satt.`],
["meinung", "Meinung sagen", "राय दिने शब्दहरू", `
die|Meinung|die Meinungen|राय|Meiner Meinung nach ist das richtig.
der|Vorteil|die Vorteile|फाइदा|Ein großer Vorteil ist der Preis.
der|Nachteil|die Nachteile|बेफाइदा|Der Nachteil ist, dass es lange dauert.
der|Grund|die Gründe|कारण|Dafür gibt es zwei Gründe.
das|Beispiel|die Beispiele|उदाहरण|Ich möchte ein Beispiel geben.
der|Vorschlag|die Vorschläge|प्रस्ताव, सुझाव|Dein Vorschlag gefällt mir.
das|Thema|die Themen|विषय|Das Thema ist sehr aktuell.
der|Unterschied|die Unterschiede|फरक|Es gibt einen großen Unterschied.
|zustimmen|stimmt zu, hat zugestimmt|सहमत हुनु|Da stimme ich dir zu.
|vorschlagen|schlägt vor, hat vorgeschlagen|प्रस्ताव राख्नु|Ich schlage vor, dass wir am Samstag fahren.
|sich entscheiden (für)|entscheidet sich, hat sich entschieden|निर्णय गर्नु|Ich habe mich für den Kurs entschieden.
|außerdem||यसबाहेक, साथै|Es ist billig. Außerdem ist es praktisch.
|trotzdem||तैपनि|Es regnet. Trotzdem gehen wir spazieren.
|deshalb||त्यसैले|Ich bin krank. Deshalb bleibe ich zu Hause.
die|Erklärung|die Erklärungen|व्याख्या|Danke für die gute Erklärung.
die|Lösung|die Lösungen|समाधान|Wir haben eine Lösung gefunden.
die|Möglichkeit|die Möglichkeiten|सम्भावना, विकल्प|Es gibt noch eine andere Möglichkeit.
der|Zweifel|die Zweifel|शङ्का|Daran habe ich keinen Zweifel.
|glauben|glaubt, hat geglaubt|विश्वास गर्नु, लाग्नु|Ich glaube, dass du recht hast.
|empfehlen|empfiehlt, hat empfohlen|सिफारिस गर्नु|Ich kann dieses Buch empfehlen.
|ablehnen|lehnt ab, hat abgelehnt|अस्वीकार गर्नु|Er hat den Vorschlag abgelehnt.
|überzeugen|überzeugt, hat überzeugt|विश्वस्त पार्नु|Das Argument überzeugt mich nicht.
|einverstanden||सहमत|Ich bin mit dem Plan einverstanden.
|wahrscheinlich||सम्भवतः|Wahrscheinlich hast du recht.`],
];

export const TOPICS = RAW.map(([id, de, ne]) => ({ id, de, ne }));
export const WORDS = RAW.flatMap(([topic, , , text]) =>
  text.trim().split("\n").map((line, i) => {
    const [art, de, forms, ne, ex] = line.split("|");
    return { k: `w_${topic}_${i}`, topic, i, art, de, forms, ne, ex };
  }));
