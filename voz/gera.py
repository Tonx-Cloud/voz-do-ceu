# Grava as falas fixas da voz do céu (falas.js) em mp3 sereno com eco e escreve vozes.js. Só grava o que falta.
# Uso: python voz/gera.py [limite]
import asyncio, glob, hashlib, json, os, subprocess, sys
import edge_tts

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
JS = "const fs=require('fs');new Function(fs.readFileSync('falas.js','utf8')+fs.readFileSync('conversas.js','utf8')+';const l=[...VOZ_INTRO,...Object.values(VOZ_RITMO).flat(),VOZ_FRACO,...Object.values(VOZ_SOLTO).flat(),...VOZ_NOME,VOZ_NIVEL,...VOZ_CENAS,...Object.values(VOZ_FOGUEIRA),...Object.values(AULAS),...Object.values(VOZ).flat(),...Object.values(CENAS_GENTE).flat(2).filter(f=>f[0]===`voce`).map(f=>f[1])];console.log(JSON.stringify([...new Set(l)]))')()"
FALAS = json.loads(subprocess.run(['node', '-e', JS], capture_output=True, check=True).stdout.decode('utf8'))
FF = sorted(glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*\ffmpeg-*\bin\ffmpeg.exe')))[-1]
# Sereno, não sinistro: engrossar a garganta ou somar uma oitava abaixo vira voz de monstro.
# Tom um pouco mais baixo com o timbre preservado, eco claro de igreja e um brilho bem baixinho uma oitava acima.
FILTRO = ('[0]aresample=44100,rubberband=pitch=0.94:formant=preserved,highpass=f=70,equalizer=f=180:t=q:w=1:g=3,equalizer=f=3200:t=q:w=1.2:g=2.5,apad=pad_dur=1.4,asplit=3[s][e][o];'
          '[e]highpass=f=350,aecho=0.8:0.85:43|71|113|173|251|367|521:0.5|0.45|0.4|0.32|0.25|0.18|0.12,lowpass=f=6500,volume=0.16[r];'
          '[o]rubberband=pitch=2:formant=preserved,highpass=f=500,aecho=0.7:0.85:90|190|310|470|650:0.5|0.42|0.34|0.26|0.18,lowpass=f=5000,volume=0.035[b];'
          '[s][r][b]amix=3:normalize=0,loudnorm=I=-16:TP=-1.5,aresample=44100')
# Escolhida pelo Ton entre três amostras; na amostra (-8%) ele achou um pouco lenta.
VOZ = dict(voice='en-US-BrianMultilingualNeural', rate='+3%', pitch='+0Hz')
nome = lambda t: hashlib.md5((t + FILTRO + json.dumps(VOZ)).encode()).hexdigest()[:10] + '.mp3'


async def grava(t, vez):
    async with vez:
        fim = 'voz/' + nome(t)
        if os.path.exists(fim):
            return
        cru = fim + '.cru'
        for i in range(5):
            try:
                await edge_tts.Communicate(t, **VOZ).save(cru)
                break
            except edge_tts.exceptions.NoAudioReceived:
                await asyncio.sleep(1 + i)
        else:
            print('FALHOU:', t)
            return
        p = await asyncio.create_subprocess_exec(FF, '-v', 'error', '-y', '-i', cru, '-filter_complex', FILTRO, '-ac', '1', '-b:a', '56k', fim)
        assert await p.wait() == 0, t
        os.remove(cru)


async def main():
    falas = FALAS[:int(sys.argv[1])] if len(sys.argv) > 1 else FALAS
    vez = asyncio.Semaphore(8)
    await asyncio.gather(*(grava(t, vez) for t in falas))
    if len(falas) < len(FALAS):
        return
    usados = {nome(t) for t in FALAS}
    for a in glob.glob('voz/*.mp3'):
        if os.path.basename(a) not in usados:
            os.remove(a)
    with open('vozes.js', 'w', encoding='utf8', newline='\n') as f:
        f.write('// Gerado por voz/gera.py.\nconst VOZES = ' + json.dumps({t: nome(t) for t in FALAS}, ensure_ascii=False, indent=1) + ';\n')
    print(len(FALAS), 'falas,', sum(map(os.path.getsize, glob.glob('voz/*.mp3'))) // 1024, 'KB')

asyncio.run(main())
