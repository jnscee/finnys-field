"""Apply the game's ICO to the Windows shell icon of the packaged Electron executable."""
import ctypes as ct
from ctypes import wintypes as w
import struct

RT_ICON, RT_GROUP_ICON = 3, 14


def icon_resources(ico):
    # ICO entries contain file offsets. A Windows icon group references resource IDs instead.
    zero, kind, count = struct.unpack_from('<HHH', ico)
    if (zero, kind) != (0, 1) or not 0 < count <= 256:
        raise ValueError('Invalid ICO directory')
    group = bytearray(ico[:6])
    images = {}
    for i in range(count):
        pos = 6 + 16*i
        size, offset = struct.unpack_from('<II', ico, pos+8)
        if not size or offset < 6 + 16*count or offset + size > len(ico):
            raise ValueError('Invalid ICO frame')
        # Keep the runtime's other icon groups and their image IDs intact.
        image_id = 0x6000 + i
        group.extend(ico[pos:pos+12] + struct.pack('<H', image_id))
        images[image_id] = ico[offset:offset+size]
    return bytes(group), images


def embed_icon(exe, ico):
    group, images = icon_resources(ico.read_bytes())
    dll = ct.WinDLL('kernel32', use_last_error=True)
    ptr = ct.c_void_p
    names_cb = ct.WINFUNCTYPE(w.BOOL, w.HMODULE, ptr, ptr, ct.c_ssize_t)
    langs_cb = ct.WINFUNCTYPE(w.BOOL, w.HMODULE, ptr, ptr, w.WORD, ct.c_ssize_t)

    def checked(value, function, args):
        if not value:
            raise ct.WinError(ct.get_last_error())
        return value

    def api(name, result, *args):
        f = getattr(dll, name)
        f.restype, f.argtypes, f.errcheck = result, args, checked
        return f

    load = api('LoadLibraryExW', w.HMODULE, w.LPCWSTR, w.HANDLE, w.DWORD)
    free = api('FreeLibrary', w.BOOL, w.HMODULE)
    names = api('EnumResourceNamesW', w.BOOL, w.HMODULE, ptr, names_cb, ct.c_ssize_t)
    langs = api('EnumResourceLanguagesW', w.BOOL, w.HMODULE, ptr, ptr, langs_cb, ct.c_ssize_t)
    begin = api('BeginUpdateResourceW', w.HANDLE, w.LPCWSTR, w.BOOL)
    update = api('UpdateResourceW', w.BOOL, w.HANDLE, ptr, ptr, w.WORD, ct.c_char_p, w.DWORD)
    finish = api('EndUpdateResourceW', w.BOOL, w.HANDLE, w.BOOL)
    find = api('FindResourceExW', w.HANDLE, w.HMODULE, ptr, ptr, w.WORD)
    size = api('SizeofResource', w.DWORD, w.HMODULE, w.HANDLE)
    get = api('LoadResource', w.HANDLE, w.HMODULE, w.HANDLE)
    lock = api('LockResource', ptr, w.HANDLE)

    # Replace the first icon group (Explorer index 0) for every language in the runtime.
    groups, languages = [], []

    @names_cb
    def collect_name(module, kind, name, context):
        groups.append(name if name <= 0xffff else ct.create_unicode_buffer(ct.wstring_at(name)))
        return True

    @langs_cb
    def collect_lang(module, kind, name, lang, context):
        languages.append(lang)
        return True

    module = load(str(exe), None, 2)  # LOAD_LIBRARY_AS_DATAFILE
    try:
        names(module, RT_GROUP_ICON, collect_name, 0)
        langs(module, RT_GROUP_ICON, groups[0], collect_lang, 0)
    finally:
        free(module)
    resources = [(RT_ICON, key, data) for key, data in images.items()]
    resources.append((RT_GROUP_ICON, groups[0], group))
    handle = begin(str(exe), False)
    try:
        for lang in languages:
            for kind, name, data in resources:
                update(handle, kind, name, lang, data, len(data))
    except BaseException:
        finish(handle, True)
        raise
    finish(handle, False)

    # Reopen the file from disk. Fail the installer build if any frame differs.
    module = load(str(exe), None, 2)
    try:
        for lang in languages:
            for kind, name, data in resources:
                entry = find(module, kind, name, lang)
                actual = ct.string_at(lock(get(module, entry)), size(module, entry))
                if actual != data:
                    raise ValueError(f'Icon resource mismatch in {exe.name}')
    finally:
        free(module)
    print(f'{exe.name}: verified {len(images)} icon sizes against {ico.name}')
