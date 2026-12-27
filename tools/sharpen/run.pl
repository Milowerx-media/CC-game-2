#!/usr/bin/perl
# Sends the pictures in "in" to Draw Things one at a time and saves the sharp ones in "out". Safe to stop and start again.
use strict; use warnings; use HTTP::Tiny; use JSON::PP; use MIME::Base64; use File::Basename; $| = 1;
chdir dirname($0); mkdir 'out'; my $url = $ENV{DT_URL} || 'http://127.0.0.1:7860'; my $http = HTTP::Tiny->new(timeout => 2400, proxy => undef, http_proxy => undef);
sub stamp { my @t = localtime; sprintf '%02d:%02d', @t[2,1] }
sub size { my $b = shift; return substr($b,1,3) eq 'PNG' ? unpack('NN', substr($b,16,8)) : (0,0) }
my $cfg = $http->get("$url/"); if (!$cfg->{success}) { print "\nDraw Things isn't answering.\nOpen it, turn on API Server (port 7860), then double-click this again.\n\n"; exit 1 }
my $c = eval { decode_json($cfg->{content}) } || {}; my $m = $c->{model} || '?'; my $l = join ' ', map { $_->{file} || '' } @{$c->{loras} || []};
if ($m !~ /qwen_image_edit_2511/ || $l !~ /lightning_4_step/) { print "\nDraw Things needs the model Qwen Image Edit 2511 and the LoRA Lightning 4-Step.\nRight now it has: $m  |  $l\nPick those two, then double-click this again.\n\n"; exit 1 }
open my $f, '<', 'jobs.tsv' or die "jobs.tsv is missing\n"; my @j = map { chomp; [split /\t/] } <$f>; close $f;
my @todo = grep { !-s "out/$_->[0].png" } @j; my ($n, $done, $t0, $bad) = (scalar @j, 0, time, 0); printf "\n%d of %d pictures are already done. Press Control-C to stop; it picks up where it left off.\n\n", $n - @todo, $n;
for my $j (@todo) {
  my ($name, $w, $h, $p) = @$j; open my $i, '<:raw', "in/$name.png" or next; local $/; my $img = encode_base64(<$i>, ''); close $i; my $ok = 0;
  for my $try (1, 2) {
    my $r = $http->post("$url/sdapi/v1/img2img", { headers => { 'Content-Type' => 'application/json' }, content => encode_json({ init_images => [$img], prompt => $p, negative_prompt => '', width => $w+0, height => $h+0, steps => 4, seed => 77, guidance_scale => 1, strength => 1, batch_size => 1, batch_count => 1 }) });
    if ($r->{success}) { my $d = eval { decode_json($r->{content}) }; my $b = $d && $d->{images} && $d->{images}[0]; if ($b) { $b =~ s/^data:[^,]*,//; my $raw = decode_base64($b); my ($rw, $rh) = size($raw);
        if ($rw != $w || $rh != $h) { print "  $name came back ${rw}x$rh instead of ${w}x$h. Stopping, tell Claude.\n"; exit 1 }
        open my $o, '>:raw', "out/$name.part"; print $o $raw; close $o; rename "out/$name.part", "out/$name.png"; $ok = 1; last } }
    print "  problem with $name: $r->{status} " . substr($r->{content} || '', 0, 200) . "\n"; sleep 10;
  }
  if (!$ok) { if (++$bad >= 4) { print "\nToo many problems in a row. Stopping. Tell Claude what it says above.\n"; exit 1 } next } $bad = 0; $done++;
  my $left = (time - $t0) / $done * (@todo - $done); printf "%s  %d of %d  %s   about %.1f hours left\n", stamp(), $n - @todo + $done, $n, $name, $left / 3600;
}
print "\nAll done! Tell Claude.\n";
