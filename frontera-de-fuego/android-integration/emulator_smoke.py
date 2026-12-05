"""Actual Android UI smoke test. Never interacts with the production installation."""
import os,pathlib,re,subprocess,sys,time,xml.etree.ElementTree as ET
apk=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2])
pkg='cl.nazaret.fronteradefuego.lab'
def adb(*args,timeout=40):
    return subprocess.check_output(['adb',*args],timeout=timeout,stderr=subprocess.STDOUT)
def shell(*args,timeout=40):
    return adb('shell',*args,timeout=timeout).decode(errors='replace')
def wait_boot():
    deadline=time.monotonic()+300
    while time.monotonic()<deadline:
        if len(sys.argv)>3:
            try:os.kill(int(sys.argv[3]),0)
            except ProcessLookupError:raise RuntimeError('emulator process exited; see emulator log')
        try:
            if shell('getprop','sys.boot_completed',timeout=10).strip()=='1':return
        except (subprocess.CalledProcessError,subprocess.TimeoutExpired):pass
        time.sleep(3)
    raise RuntimeError('emulator did not boot')
def ui():
    shell('uiautomator','dump','/sdcard/frontera-ui.xml')
    return adb('exec-out','cat','/sdcard/frontera-ui.xml').decode(errors='replace')
def tap_label(label):
    for _ in range(12):
        raw=ui()
        for n in ET.fromstring(raw).iter('node'):
            if n.get('text')==label or n.get('content-desc')==label:
                nums=list(map(int,re.findall(r'\d+',n.get('bounds',''))))
                if len(nums)==4:
                    shell('input','tap',str((nums[0]+nums[2])//2),str((nums[1]+nums[3])//2));return
        shell('input','swipe','700','600','700','250','300')
        time.sleep(1)
    raise AssertionError('missing UI label: '+label)
try:
    wait_boot()
    shell('input','keyevent','82')
    adb('install',str(apk),timeout=90)
    adb('logcat','-c')
    shell('am','start','-W','-n',pkg+'/cl.nazaret.fronteradefuego.LauncherActivity')
    time.sleep(3)
    tap_label('MUNDO 3D')
    raw=''
    for _ in range(15):
        time.sleep(2)
        raw=ui()
        if 'Altitud:' in raw and 'FPS aprox.' in raw:break
    (out/'frontera-world-ui.xml').write_text(raw,encoding='utf-8')
    (out/'frontera-world-screen.png').write_bytes(adb('exec-out','screencap','-p'))
    assert 'Altitud:' in raw and 'FPS aprox.' in raw,'WebGL HUD not observed'
    shell('input','keyevent','4')
    time.sleep(2)
    assert 'MUNDO 3D' in ui(),'Back did not return to launcher'
    print('PASS: Android 14 isolated debug app launched world, displayed live HUD and returned to menu')
finally:
    try:(out/'frontera-android-logcat.txt').write_bytes(adb('logcat','-d','-t','300'))
    except Exception:pass
