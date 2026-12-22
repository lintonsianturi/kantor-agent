<?php
declare(strict_types=1);

/** Peran sebuah subagent dari kata kunci — aturan lengkap di lib/node/roles.mjs (harus identik). */
final class KRoles
{
    /** @param list<array{name:string,keywords:list<string>,over?:list<string>}> $roles */
    public static function of(array $roles, string $description, string $agentType): int
    {
        foreach ([$description, $agentType] as $source) {
            $text = self::norm($source);
            $best = -1;
            $bestPos = 0;
            $bestLen = 0;
            $bestKey = '';
            $hits = [];
            foreach ($roles as $i => $role) {
                foreach ($role['keywords'] as $keyword) {
                    $k = self::norm($keyword);
                    $pos = strpos($text, $k);
                    if ($k === ' ' || $pos === false) {
                        continue;
                    }
                    $hits[$i][] = $keyword;
                    if ($best < 0 || $pos < $bestPos || ($pos === $bestPos && strlen($k) > $bestLen)) {
                        $best = $i;
                        $bestPos = $pos;
                        $bestLen = strlen($k);
                        $bestKey = $keyword;
                    }
                }
            }
            if ($best >= 0) {
                foreach ($roles as $i => $role) {
                    $over = $role['over'] ?? [];
                    if (isset($hits[$i]) && in_array($bestKey, $over, true) && array_diff($hits[$best], $over) === []) {
                        return $i;
                    }
                }
                return $best;
            }
        }
        foreach ($roles as $i => $role) {
            if ($role['keywords'] === []) {
                return $i;
            }
        }
        return count($roles) - 1;
    }

    private static function norm(string $s): string
    {
        $s = (string) preg_replace('/[^a-z0-9]+/', ' ', strtolower($s));
        return (string) preg_replace('/ +/', ' ', ' ' . $s . ' ');
    }
}
