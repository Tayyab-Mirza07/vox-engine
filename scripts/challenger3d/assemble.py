"""PNG frames (every 2nd) of film.py -> public/challenger/3d/<shot>.mp4 at 30 fps, 1080x1920.  assemble.py <frames dir> [shots…]"""
import glob, re, subprocess, sys
src = sys.argv[1]; want = sys.argv[2:] or ['K', 'O', 'I', 'M1', 'M2', 'P', 'U', 'L']; R = {'M1': ('M', 0, 300), 'M2': ('M', 504, 700)}
for n in want:
    s, a, b = R.get(n, (n, 0, 9999)); f = [p for p in sorted(glob.glob(f'{src}/{s}[0-9]*.png')) if a <= int(re.findall(r'(\d+)\.png', p)[0]) < b]
    lst = f'{src}/{n}.txt'; open(lst, 'w').write(''.join(f"file '{p}'\nduration {1/15}\n" for p in f + [f[-1]] * 2))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-r', '15', '-f', 'concat', '-safe', '0', '-i', lst, '-vf', 'minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,scale=1080:1920:flags=lanczos,unsharp=5:5:.45', '-frames:v', str(len(f) * 2), '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', '-threads', '2', f'public/challenger/3d/{n}.mp4'], check=True); print(n, len(f) * 2)
