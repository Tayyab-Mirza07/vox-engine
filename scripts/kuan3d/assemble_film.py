"""frames of film.py (even frames; every frame in the scare) -> public/kuan/3d/film.mp4, 1080x1920 at 30 fps.
Each shot is motion-interpolated 15 -> 30 fps on its own, so nothing is blended across a cut.  usage: assemble_film.py FRAMES OUT.mp4 'a,b;a,b;...' J END"""
import subprocess, sys, os, tempfile
src, out, spans, J, END = sys.argv[1], sys.argv[2], [tuple(map(int, s.split(','))) for s in sys.argv[3].split(';')], int(sys.argv[4]), int(sys.argv[5])
tmp = tempfile.mkdtemp(); parts = []
enc = ['-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30']
up = 'scale=1080:1920:flags=lanczos,unsharp=5:5:.45'
for k, (a, b) in enumerate(spans):
    p = f'{tmp}/{k:02d}.mp4'; parts.append(p); n = b - a
    if a == J + 30: cmd = ['-f', 'lavfi', '-i', f'color=black:s=1080x1920:r=30', '-frames:v', str(n)]
    else:
        full = a == J; fr = [f for f in range(a, b) if os.path.exists(f'{src}/{f:04d}.png') and (full or f % 2 == 0)]; assert fr, (a, b)
        lst = f'{tmp}/{k:02d}.txt'; r = 30 if full else 15
        open(lst, 'w').write(''.join(f"file '{src}/{f:04d}.png'\nduration {1 / r:.6f}\n" for f in fr + [fr[-1]] * 3))
        vf = ('' if full else 'minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,') + up + ',tpad=stop_mode=clone:stop_duration=1'
        cmd = ['-f', 'concat', '-safe', '0', '-r', str(r), '-i', lst, '-vf', vf, '-frames:v', str(n)]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *cmd, *enc, p], check=True)
open(f'{tmp}/all.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/all.txt', '-c', 'copy', '-movflags', '+faststart', out], check=True)
