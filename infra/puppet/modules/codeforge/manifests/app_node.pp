# @summary Provisions CLIENT1 (CodeForge Docker Compose + Apache Reverse Proxy + NRPE)
# Secrets live ONLY in /opt/codeforge/.env (never managed by Puppet).
class codeforge::app_node {
  include codeforge
  include codeforge::docker
  include codeforge::apache

  package { ['git', 'nagios-nrpe-server', 'monitoring-plugins']:
    ensure => installed,
  }

  file { ['/opt/codeforge', '/etc/codeforge']:
    ensure => directory,
    owner  => 'root',
    group  => 'root',
    mode   => '0755',
  }

  file { '/tmp/codeforge-workspaces':
    ensure => directory,
    owner  => 'root',
    group  => 'root',
    mode   => '1777',
  }

  file { '/etc/systemd/system/codeforge-compose.service':
    ensure  => file,
    mode    => '0644',
    content => epp('codeforge/codeforge-compose.service.epp'),
    notify  => Exec['codeforge-systemd-reload'],
  }

  exec { 'codeforge-systemd-reload':
    command     => '/bin/systemctl daemon-reload',
    refreshonly => true,
  }

  service { 'codeforge-compose':
    ensure  => running,
    enable  => true,
    require => [
      Exec['codeforge-systemd-reload'],
      Service['docker'],
      File['/tmp/codeforge-workspaces'],
    ],
  }

  file { '/etc/nagios/nrpe.d/codeforge.cfg':
    ensure  => file,
    mode    => '0644',
    source  => 'puppet:///modules/codeforge/client1_nrpe_local.cfg',
    require => Package['nagios-nrpe-server'],
    notify  => Service['nagios-nrpe-server'],
  }

  service { 'nagios-nrpe-server':
    ensure  => running,
    enable  => true,
    require => Package['nagios-nrpe-server'],
  }
}
